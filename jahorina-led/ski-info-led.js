/* Ski info Jahorina — LED panel (uspravan ekran, npr. 256 × 384 px; radi i na drugim širinama i visinama).
   Ugradnja: na LED stranici (šablon bez zaglavlja) Elementor HTML widget sa redom iz napravi-widget.py:
     <div id="jl-led"></div> + ova skripta sa jsDelivr-a (zaključana na commit + SRI).
   Podaci: uživo sa stranice „Ski info“ (WordPress REST, isti plugin koji crta /ski-info/), osvježavanje svakih 60 s.
   Od kraja dnevnog skijanja do kraja noćnog prikazuje „Noćno skijanje info“.
   Podešavanja (atributi na #jl-led, sve neobavezno):
     data-dan="ski-info"  data-noc="nocno-skijanje-info"   slug stranica sa podacima („data-noc=""“ = bez noćnog)
     data-jezik="en"       engleski natpisi i podaci sa /en/
     data-poruka="…"       obavještenje na posebnom ekranu (narandžasto); prazno = nema
     data-mod="dan|noc"    uvijek dnevno / uvijek noćno (inače samo po radnom vremenu)
     data-trajanje="8"     sekundi po ekranu
   LED programi (npr. LEDVISION) imaju svoj, često stari pregledač, zato bez novijih stvari: XMLHttpRequest umjesto fetch,
   bez Promise, bez CSS promjenljivih (veličine se računaju u pikselima), bez inset, grid i gap u flex rasporedu. */
(function (w, d) {
  'use strict';
  var root = d.getElementById('jl-led');
  if (!root || root.__jl) return;
  root.__jl = 1;

  /* ---------- podešavanja i natpisi ---------- */
  var HERE = (function () {
    var s = d.currentScript && d.currentScript.src;
    if (!s) { var all = d.getElementsByTagName('script'); for (var i = all.length - 1; i >= 0; i--) if (/ski-info-led\.js/.test(all[i].src)) { s = all[i].src; break; } }
    return (s || '').replace(/[?#].*$/, '').replace(/[^\/]*$/, '');
  })();
  function opt(k, def) { var v = root.getAttribute('data-' + k); return v == null ? def : v; }
  var EN = opt('jezik', '') === 'en';
  var CFG = {
    dan: opt('dan', 'ski-info') || 'ski-info', noc: opt('noc', 'nocno-skijanje-info'),
    poruka: clean(opt('poruka', '')), mod: opt('mod', 'auto'),
    sec: Math.max(4, +opt('trajanje', 8) || 8), logo: opt('logo', '') || HERE + 'slike/logo.png'
  };
  var T = EN ? {
    ski: 'SKI INFO', day: 'DAY', night: 'NIGHT', today: 'Today on the slopes', tonight: 'Tonight on the slopes',
    lifts: 'Lifts', runs: 'Slopes', kids: 'Ski kindergartens', notice: 'Notice',
    on: { lifts: 'open', runs: 'open', kids: 'open' }, snow: 'Snow', wind: 'Wind', upd: 'Updated',
    loading: 'Loading data…', fail: 'Data is currently unavailable', site: 'oc-jahorina.com',
    days: ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT']
  } : {
    ski: 'SKI INFO', day: 'DNEVNO', night: 'NOĆNO', today: 'Stanje danas', tonight: 'Stanje večeras',
    lifts: 'Žičare', runs: 'Staze', kids: 'Ski vrtići', notice: 'Obavještenje',
    on: { lifts: 'radi', runs: 'otvoreno', kids: 'otvoreno' }, snow: 'Snijeg', wind: 'Vjetar', upd: 'Ažurirano',
    loading: 'Podaci se učitavaju…', fail: 'Podaci trenutno nisu dostupni', site: 'oc-jahorina.com',
    days: ['NED', 'PON', 'UTO', 'SRI', 'ČET', 'PET', 'SUB']
  };
  // u Elementor editoru panel ostaje u stranici (256 × 512), da se stranica može uređivati
  var EDIT = /(^|\s)elementor-editor-active(\s|$)/.test(d.body && d.body.className || '') || /[?&]elementor-preview=/.test(location.search);

  /* ---------- pomoćno ---------- */
  function clean(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').replace(/^ | $/g, ''); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function has(e, c) { return (' ' + (e.getAttribute('class') || '') + ' ').indexOf(' ' + c + ' ') > -1; }
  function tog(e, c, on) {   // classList.toggle(c, on) ne radi u IE11
    var cur = ' ' + (e.getAttribute('class') || '') + ' ', is = cur.indexOf(' ' + c + ' ') > -1;
    if (on && !is) e.setAttribute('class', clean(cur + c));
    if (!on && is) e.setAttribute('class', clean(cur.replace(' ' + c + ' ', ' ')));
  }
  function each(list, fn) { for (var i = 0; i < list.length; i++) fn(list[i], i); }
  function pad(n) { n = String(n); return n.length < 2 ? '0' + n : n; }
  function hoursIn(s) { var m = String(s || '').match(/(\d{1,2})[:.](\d{2})\s*[–—-]\s*(\d{1,2})[:.](\d{2})/); return m ? { a: +m[1] * 60 + +m[2], b: +m[3] * 60 + +m[4], txt: pad(m[1]) + ':' + m[2] + '–' + pad(m[3]) + ':' + m[4] } : null; }

  /* ---------- izgled: @N = N piksela na ekranu širine 256; skripta ih preračuna u piksele za stvarnu širinu ---------- */
  var FLEX = 'display:-webkit-box;display:-ms-flexbox;display:-webkit-flex;display:flex;';
  var COL = FLEX + '-webkit-box-orient:vertical;-ms-flex-direction:column;-webkit-flex-direction:column;flex-direction:column;';
  var CENTER = FLEX + '-ms-flex-align:center;-webkit-align-items:center;align-items:center;-ms-flex-pack:center;-webkit-justify-content:center;justify-content:center;';
  var ROW = FLEX + '-ms-flex-align:center;-webkit-align-items:center;align-items:center;-ms-flex-pack:justify;-webkit-justify-content:space-between;justify-content:space-between;';
  var GROW = '-webkit-box-flex:1;-ms-flex:1 1 auto;-webkit-flex:1 1 auto;flex:1 1 auto;min-height:0;';
  var NONE = '-ms-flex:none;-webkit-flex:none;flex:none;';
  var TPL = [
    '#R{display:block;position:fixed;top:0;left:0;right:0;bottom:0;width:auto;height:auto;max-width:none;margin:0;padding:0;border:0;z-index:2147483000;overflow:hidden;background:#000;color:#fff;',
    "font:600 @12/1.2 'Barlow Semi Condensed','Barlow','Arial Narrow',Arial,sans-serif;text-align:left;-webkit-font-smoothing:antialiased}",
    '#R.jl--edit{position:relative;top:auto;left:auto;right:auto;bottom:auto;width:256px;height:512px;margin:0 auto}',
    /* na LED-u se prikazuje samo panel: ostatak stranice (zaglavlje, meni, podnožje, stari sadržaj) se ni ne crta */
    'html.jl-solo,html.jl-solo body{margin:0!important;padding:0!important;background:#000!important;overflow:hidden!important}',
    'html.jl-solo body > *:not(#R){display:none!important}',
    '#R *{box-sizing:border-box;margin:0;padding:0;border:0;font:inherit;color:inherit;letter-spacing:inherit;text-transform:inherit;line-height:inherit;text-decoration:none;list-style:none;background:none;box-shadow:none;text-shadow:none;float:none}',
    '#R .jl{position:absolute;top:0;left:0;right:0;bottom:0;' + COL + 'padding:@9 @10 @7}',
    /* zaglavlje: logo, sat i datum; ispod natpis SKI INFO i radno vrijeme */
    '#R .jl-top{' + ROW + NONE + '}',
    '#R .jl-logo{display:block;height:@32;width:auto;max-width:62%}',
    '#R .jl-clock{margin-left:@8;text-align:right}',
    "#R .jl-time{display:block;font:800 @25/1 'Archivo',Arial,sans-serif;letter-spacing:-.01em}",
    "#R .jl-date{display:block;margin-top:@2;font:700 @10/1 'Archivo',Arial,sans-serif;letter-spacing:@1;color:rgba(255,255,255,.62)}",
    '#R .jl-head{' + ROW + NONE + 'margin-top:@9;padding:@6 0;border-top:@1 solid rgba(255,255,255,.16);border-bottom:@1 solid rgba(255,255,255,.16)}',
    "#R .jl-ski{" + FLEX + "-ms-flex-align:center;-webkit-align-items:center;align-items:center;white-space:nowrap;font:800 @12/1 'Archivo',Arial,sans-serif;letter-spacing:@2.4;color:#00B9F2}",
    '#R .jl-ski i{display:block;width:@3;height:@12;margin-right:@6;border-radius:@2;background:#00B9F2}',
    "#R .jl-mode{margin-left:@6;font:700 @10/1 'Archivo',Arial,sans-serif;letter-spacing:@.8;color:rgba(255,255,255,.78);white-space:nowrap}",
    '#R .jl-mode b{color:#fff}',
    /* ekrani koji se smjenjuju */
    '#R .jl-stage{position:relative;' + GROW + 'margin-top:@8}',
    '#R .jl-pg{position:absolute;top:0;left:0;right:0;bottom:0;' + COL + 'opacity:0;visibility:hidden;-webkit-transition:opacity .45s ease,visibility 0s linear .45s;transition:opacity .45s ease,visibility 0s linear .45s}',
    '#R .jl-pg.is-on{opacity:1;visibility:visible;-webkit-transition:opacity .45s ease;transition:opacity .45s ease}',
    /* pregled */
    "#R .jl-kick{display:block;" + NONE + "font:800 @11/1 'Archivo',Arial,sans-serif;letter-spacing:@1.6;text-transform:uppercase;color:rgba(255,255,255,.62);margin-bottom:@4}",
    '#R .jl-ov-top{' + COL + GROW + '}',
    '#R .jl-stats{' + COL + GROW + '}',
    '#R .jl-stat{' + COL + '-ms-flex-pack:center;-webkit-justify-content:center;justify-content:center;-webkit-box-flex:1;-ms-flex:1 1 0px;-webkit-flex:1 1 0;flex:1 1 0;min-height:0;padding:@9 @10 @10;border-radius:@8;background:#0B1528}',
    '#R .jl-stat + .jl-stat{margin-top:@7}',
    '#R .jl-stat-r{' + ROW + '-ms-flex-align:end;-webkit-align-items:flex-end;align-items:flex-end}',
    '#R .jl-stat-l{font-size:@14;font-weight:700;text-transform:uppercase;letter-spacing:@.6;padding-bottom:@4}',
    "#R .jl-stat-v{font:800 @15/1 'Archivo',Arial,sans-serif;color:rgba(255,255,255,.55);white-space:nowrap}",
    '#R .jl-stat-v b{font-size:@30;color:#fff}',
    '#R .jl-stat.has-on .jl-stat-v b{color:#2BE07A}',
    '#R .jl-meter{display:block;height:@4;margin-top:@6;border-radius:@2;background:rgba(255,255,255,.14);overflow:hidden}',
    '#R .jl-meter s{display:block;height:100%;border-radius:@2;background:#2BE07A}',
    '#R .jl-wx{' + NONE + 'margin-top:@8;padding:@10;border-radius:@8;background:#0B1528}',
    '#R .jl-wx-r{' + FLEX + '-ms-flex-align:center;-webkit-align-items:center;align-items:center}',
    '#R .jl-wx svg{display:block;width:@30;height:@30;margin-right:@10;color:#FFC542}',
    "#R .jl-wx-t{font:800 @30/1 'Archivo',Arial,sans-serif}",
    "#R .jl-wx-t small{display:block;margin-top:@3;font:700 @11/1.1 'Barlow Semi Condensed',Arial,sans-serif;letter-spacing:@.6;text-transform:uppercase;color:rgba(255,255,255,.75)}",
    '#R .jl-wx-row{' + ROW + 'margin-top:@8;padding-top:@8;border-top:@1 solid rgba(255,255,255,.14);font-size:@11;text-transform:uppercase;letter-spacing:@.6;color:rgba(255,255,255,.7)}',
    "#R .jl-wx-row b{display:block;margin-top:@2;font:800 @16/1 'Archivo',Arial,sans-serif;letter-spacing:0;text-transform:none;color:#fff}",
    '#R .jl-wx-row span + span{text-align:right}',
    /* niži ekrani: zbijeniji pregled; vrlo niski: vrijeme na svom ekranu */
    '#R .is-tight .jl-stat{padding:@6 @9 @7}',
    '#R .is-tight .jl-stat + .jl-stat{margin-top:@5}',
    '#R .is-tight .jl-stat-v b{font-size:@24}',
    '#R .is-tight .jl-wx{padding:@8}',
    '#R .is-tight .jl-wx svg{width:@24;height:@24}',
    '#R .is-tight .jl-wx-t{font-size:@24}',
    '#R .is-tight .jl-wx-row{margin-top:@6;padding-top:@6}',
    '#R .is-mini .jl-stat{padding:@4 @8}',
    '#R .is-mini .jl-meter{display:none}',
    '#R .is-mini .jl-stat-v b{font-size:@19}',
    /* liste (žičare, staze, ski vrtići) */
    '#R .jl-lh{' + ROW + '-ms-flex-align:baseline;-webkit-align-items:baseline;align-items:baseline;' + NONE + '}',
    "#R .jl-lt{font:800 @17/1 'Archivo',Arial,sans-serif;text-transform:uppercase;letter-spacing:@.4;white-space:nowrap}",
    "#R .jl-lc{margin-left:@6;font:800 @13/1 'Archivo',Arial,sans-serif;color:rgba(255,255,255,.55);white-space:nowrap}",
    '#R .jl-lc b{color:#2BE07A;font-size:@17}',
    "#R .jl-lc span{margin-left:@3;font:700 @11/1 'Barlow Semi Condensed',Arial,sans-serif;text-transform:uppercase;letter-spacing:@.6}",
    '#R .jl-ls{' + ROW + NONE + 'margin:@5 0 @4;font-size:@10.5;font-weight:700;letter-spacing:@.8;text-transform:uppercase;color:rgba(255,255,255,.55)}',
    '#R .jl-rows{' + GROW + '}',
    '#R .jl-row{' + FLEX + '-ms-flex-align:center;-webkit-align-items:center;align-items:center;height:@24;border-bottom:@1 solid rgba(255,255,255,.08)}',
    '#R .jl-row.is-gap{border-top:@1 solid rgba(255,255,255,.3)}',
    '#R .jl-st{' + CENTER + NONE + 'width:@15;height:@15;margin-right:@8;border-radius:50%;background:#FF453A;color:#000}',
    '#R .jl-st svg{display:block;width:@10;height:@10}',
    '#R .jl-row.is-on .jl-st{background:#2BE07A}',
    '#R .jl-row.is-warn .jl-st{background:#FF9F0A}',
    '#R .jl-nm{' + GROW + 'min-width:0;font-size:@14;font-weight:700;text-transform:uppercase;letter-spacing:@.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#R .jl-row.is-off .jl-nm{color:rgba(255,255,255,.5)}',
    '#R .jl-hr{' + NONE + 'margin-left:@8;font-size:@11;font-weight:700;color:rgba(255,255,255,.6)}',
    /* broj staze u boji težine (plava, crvena, crna) */
    "#R .jl-num{" + CENTER + NONE + "min-width:@24;height:@16;margin-right:@8;padding:0 @3;border-radius:@4;font:800 @10.5/1 'Archivo',Arial,sans-serif;background:#1E6BFF;color:#fff}",
    '#R .jl-num.d-crvena{background:#E5322D}',
    '#R .jl-num.d-crna{background:#000;box-shadow:inset 0 0 0 @1.5 #fff}',
    '#R .jl-num.d-zelena{background:#13A44B}',
    '#R .jl-row.is-off .jl-num{opacity:.55}',
    /* obavještenje */
    '#R .jl-msg{-ms-flex-pack:center;-webkit-justify-content:center;justify-content:center;padding:@14 @12;border-radius:@8;background:#1F1405;box-shadow:inset 0 0 0 @1.5 #FF9F0A}',
    '#R .jl-msg .jl-kick{' + FLEX + '-ms-flex-align:center;-webkit-align-items:center;align-items:center;color:#FF9F0A;margin-bottom:@12}',
    '#R .jl-msg .jl-kick svg{display:block;width:@13;height:@13;margin-right:@6}',
    '#R .jl-msg p{font-size:@18;line-height:1.25;font-weight:700}',
    /* učitavanje / greška */
    '#R .jl-wait{-ms-flex-pack:center;-webkit-justify-content:center;justify-content:center;-ms-flex-align:center;-webkit-align-items:center;align-items:center;text-align:center;font-size:@14;color:rgba(255,255,255,.7)}',
    /* podnožje: koji je ekran na redu, adresa, vrijeme ažuriranja */
    '#R .jl-foot{' + NONE + 'margin-top:@8}',
    '#R .jl-prog{' + FLEX + 'height:@3}',
    '#R .jl-prog i{display:block;-webkit-box-flex:1;-ms-flex:1 1 0px;-webkit-flex:1 1 0;flex:1 1 0;border-radius:@2;background:rgba(255,255,255,.16);overflow:hidden}',
    '#R .jl-prog i + i{margin-left:@4}',
    '#R .jl-prog i.is-done{background:rgba(255,255,255,.5)}',
    '#R .jl-prog i s{display:block;height:100%;width:0;background:#00B9F2}',
    '#R .jl-prog i.is-on s{-webkit-animation:jlFill 8s linear forwards;animation:jlFill 8s linear forwards}',
    '@-webkit-keyframes jlFill{to{width:100%}}',
    '@keyframes jlFill{to{width:100%}}',
    '#R .jl-meta{' + ROW + 'margin-top:@5;font-size:@10;font-weight:700;letter-spacing:@.6;color:rgba(255,255,255,.5)}',
    '#R .jl-upd{margin-left:@6;text-transform:uppercase;white-space:nowrap}',
    '#R .jl-upd.is-old{color:#FF9F0A}'
  ].join('\n').replace(/#R/g, '#jl-led');

  var U = 1;   // piksela po „jedinici“ (širina / 256)
  var st = d.getElementById('jl-css');
  if (!st) { st = d.createElement('style'); st.id = 'jl-css'; (d.head || d.documentElement).appendChild(st); }
  function styles() {
    U = EDIT ? 1 : (root.clientWidth || w.innerWidth || 256) / 256;
    var css = TPL.replace(/@(\d*\.?\d+)/g, function (_, n) { return (+n * U).toFixed(2) + 'px'; });
    if (st.styleSheet) st.styleSheet.cssText = css; else st.textContent = css;
  }
  if (!d.querySelector('link[href*="Barlow+Semi+Condensed"]')) {
    var fl = d.createElement('link'); fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Barlow+Semi+Condensed:wght@600;700&display=swap';
    (d.head || d.documentElement).appendChild(fl);
  }
  if (EDIT) tog(root, 'jl--edit', true);
  else {   // samo panel: bez zaglavlja, menija i podnožja sajta, bez skrolovanja
    if (root.parentNode !== d.body) d.body.appendChild(root);
    tog(d.documentElement, 'jl-solo', true);
  }
  styles();

  var SVG = function (p, vb, sw) { return '<svg viewBox="' + (vb || '0 0 16 16') + '" fill="none" stroke="currentColor" stroke-width="' + (sw || 2.6) + '" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + p + '</svg>'; };
  var GLYPH = { on: SVG('<path d="M3.4 8.6l2.9 2.9 6.3-7"/>'), off: SVG('<path d="M4.4 4.4l7.2 7.2M11.6 4.4l-7.2 7.2"/>'), warn: SVG('<path d="M8 3.6v5.2M8 12.2v.2"/>') };
  var WX = {
    sun: SVG('<circle cx="12" cy="12" r="4.4"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M5.4 18.6l1.7-1.7M16.9 7.1l1.7-1.7"/>', '0 0 24 24', 2),
    cloud: SVG('<path d="M7 18.5h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 9.4 4.6 4.6 0 0 0 7 18.5z"/>', '0 0 24 24', 2),
    snow: SVG('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.6L12 7l2.5-2.4M9.5 19.4L12 17l2.5 2.4"/>', '0 0 24 24', 2),
    fog: SVG('<path d="M4 9h16M3 13h18M5 17h14"/>', '0 0 24 24', 2)
  };
  function wxIcon(s) {
    s = String(s || '').toLowerCase();
    if (/snij|snow|mećav|susnj/.test(s)) return WX.snow;
    if (/magl|fog|mist/.test(s)) return WX.fog;
    if (/obla|cloud|kiš|rain|overcast/.test(s)) return WX.cloud;
    return WX.sun;
  }

  // vrijeme po Sarajevu (i kad sat uređaja nije tačan: ispravka iz zaglavlja Date odgovora servera)
  var skew = 0;
  function now() { return new Date().getTime() + skew; }
  function local(ms) {
    var dt = new Date(ms);
    try {
      var p = {};
      new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sarajevo', weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false })
        .formatToParts(dt).forEach(function (x) { p[x.type] = x.value; });
      var wd = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday);
      if (wd > -1 && p.hour) return { wd: wd, d: p.day, m: p.month, h: p.hour === '24' ? '00' : p.hour, min: p.minute };
    } catch (e) {}
    // stari pregledači: vrijeme uređaja (LED računar je u istoj vremenskoj zoni)
    return { wd: dt.getDay(), d: pad(dt.getDate()), m: pad(dt.getMonth() + 1), h: pad(dt.getHours()), min: pad(dt.getMinutes()) };
  }

  /* ---------- podaci: izlaz plugina sa stranice Ski info (oc-dsi), čita se iz WordPress REST-a ---------- */
  function doc(html) {
    try { if (w.DOMParser) { var x = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html'); if (x && x.body) return x; } } catch (e) {}
    var y = d.implementation.createHTMLDocument('');   // bez učitavanja slika iz sadržaja
    y.body.innerHTML = html;
    return y;
  }
  function parse(html) {
    var fe = doc(html).querySelector('.oc-dsi-frontend');
    if (!fe) return null;
    function tx(sel) { var e = fe.querySelector(sel); return e ? clean(e.textContent) : ''; }
    var t = fe.querySelector('.oc-dsi-relative-time'), hb = fe.querySelector('.oc-dsi-hours-badge');
    var m = { ts: t ? (+t.getAttribute('data-timestamp') || 0) * 1000 : 0, temp: tx('.oc-dsi-weather-temp'), sky: tx('.oc-dsi-weather-label'),
      snow: tx('.oc-dsi-weather-depth strong'), wind: tx('.oc-dsi-weather-wind strong'), hours: hoursIn(hb && hb.textContent), lifts: null, runs: null, kids: null, misc: [] };
    each(fe.querySelectorAll('.oc-dsi-card'), function (c) {
      var type = ((c.getAttribute('class') || '').match(/oc-dsi-card--([\w-]+)/) || [])[1] || '';
      var title = c.querySelector('.oc-dsi-card-title'), meta = c.querySelector('.oc-dsi-card-header-meta');
      var card = { type: type, title: clean(title && title.textContent), hours: hoursIn(meta && meta.textContent), items: [] };
      each(c.querySelectorAll('.oc-dsi-item'), function (li) {
        var nm = li.querySelector('.oc-dsi-item-name'), pill = li.querySelector('.oc-dsi-status-pill'), dot = li.querySelector('[class*="oc-dsi-diff-dot-"]');
        var status = clean(pill && pill.textContent), on = has(li, 'oc-dsi-on');
        // treće stanje (priprema, vjetar, djelimično…) ako ga plugin ikad pošalje
        var warn = /priprem|vjetar|kasn|ogranič|djelimi|prepar|wind|delay|limited|partial/i.test(status);
        card.items.push({ name: clean(nm && nm.textContent), s: warn ? 'warn' : on ? 'on' : 'off',
          diff: dot ? ((dot.getAttribute('class') || '').match(/oc-dsi-diff-dot-(\w+)/) || [])[1] : '' });
      });
      if (/zicare|lift/.test(type)) m.lifts = card;
      else if (/staze|slope|run/.test(type)) m.runs = card;
      else if (/vrtic|kinder/.test(type)) m.kids = card;
      else if (card.items.length) m.misc.push(card);
    });
    if (!m.hours && m.lifts) m.hours = m.lifts.hours;
    return m;
  }
  // „Staza 1a – Poljice (plava staza)“ → broj 1a, naziv Poljice, težina iz boje tačke ili iz zagrade
  function run(it) {
    var x = it.name.match(/^\S+\s+(\d+[a-z]?)\s*[–—-]\s*(.+?)\s*(?:\(([^)]*)\))?$/i), par = x && x[3] || '';
    var diff = it.diff || (/plav|blue/i.test(par) ? 'plava' : /crven|red/i.test(par) ? 'crvena' : /crn|black/i.test(par) ? 'crna' : '');
    var D = { blue: 'plava', red: 'crvena', black: 'crna', green: 'zelena' };
    return x ? { num: x[1], name: x[2], diff: D[diff] || diff } : { num: '', name: it.name, diff: D[diff] || diff };
  }

  var BASES = (EN ? ['/en/wp-json/'] : []).concat(['/wp-json/', '/?rest_route=/']);
  function get(slug, ok, fail) {
    var i = 0;
    (function attempt() {
      var b = BASES[i], q = 'wp/v2/pages' + (b.indexOf('?') > -1 ? '&' : '?') + 'slug=' + encodeURIComponent(slug) + '&_fields=content&_=' + new Date().getTime();
      var x = new XMLHttpRequest(), done = false;
      function next(e) { if (done) return; done = true; if (++i < BASES.length) attempt(); else fail(e); }
      x.open('GET', b + q, true);
      x.timeout = 20000;
      x.onreadystatechange = function () {
        if (x.readyState !== 4 || done) return;
        var dh = x.getResponseHeader('Date'), dp = dh ? Date.parse(dh) : NaN;
        if (!isNaN(dp)) { var k = dp - new Date().getTime(); skew = Math.abs(k) > 90000 ? k : 0; }
        if (x.status < 200 || x.status >= 300) return next(new Error('HTTP ' + x.status + ' · ' + slug));
        var m = null;
        try { var a = JSON.parse(x.responseText); m = a && a[0] && a[0].content && parse(a[0].content.rendered); } catch (e) {}
        if (!m) return next(new Error('nema podataka · ' + slug));
        done = true; ok(m);
      };
      x.ontimeout = function () { next(new Error('isteklo vrijeme · ' + slug)); };
      x.send();
    })();
  }

  /* ---------- ekrani ---------- */
  var DATA = { dan: null, noc: null }, SIG = '', pages = [], cur = 0, timer = null;

  function mode() {
    if (CFG.mod === 'dan' || !DATA.noc) return 'dan';
    if (CFG.mod === 'noc' || !DATA.dan) return 'noc';
    // od kraja dnevnog do 15 min poslije kraja noćnog skijanja
    var L = local(now()), t = +L.h * 60 + +L.min, dh = DATA.dan.hours, nh = DATA.noc.hours || { a: 18 * 60, b: 21 * 60 };
    return dh && t >= dh.b && t <= nh.b + 15 ? 'noc' : 'dan';
  }
  function count(card) { var n = 0; each(card.items, function (it) { if (it.s === 'on') n++; }); return n; }
  function sorted(items) {   // prvo ono što radi, pa upozorenja, pa zatvoreno (redoslijed iz plugina ostaje u grupi)
    var R = { on: 0, warn: 1, off: 2 };
    return items.map(function (it, k) { return { it: it, k: k }; }).sort(function (a, b) { return R[a.it.s] - R[b.it.s] || a.k - b.k; }).map(function (x) { return x.it; });
  }
  function row(it, kind, h, gap) {
    var r = kind === 'runs' ? run(it) : null;
    return '<div class="jl-row is-' + it.s + (gap ? ' is-gap' : '') + '" style="height:' + h.toFixed(1) + 'px"><i class="jl-st">' + GLYPH[it.s] + '</i>' +
      (r && r.num ? '<b class="jl-num d-' + esc(r.diff || 'plava') + '">' + esc(r.num) + '</b>' : '') +
      '<span class="jl-nm">' + esc(r ? r.name : it.name) + '</span>' + (it.hours ? '<span class="jl-hr">' + esc(it.hours) + '</span>' : '') + '</div>';
  }
  function head(title, on, total, kind, sub) {
    return '<div class="jl-lh"><span class="jl-lt">' + esc(title) + '</span>' + (total ? '<span class="jl-lc"><b>' + on + '</b>/' + total + '<span>' + esc(T.on[kind] || '') + '</span></span>' : '') + '</div>' +
      '<div class="jl-ls">' + sub + '</div>';
  }

  // stranice sa listama: koliko redova staje zavisi od visine ekrana; red je 22–30 px (na širini 256)
  function build(m, night) {
    var P = [], u = U, stage = root.querySelector('.jl-stage'), H = stage ? stage.clientHeight : 300;
    var avail = H - 46 * u, MIN = 22 * u, MAX = 30 * u;
    // extra: redovi iza crte (snowboard park, ski bike, sankalište sa svojim vremenom)
    function lists(card, kind, title, extra) {
      if (!card || !card.items.length && !(extra && extra.length)) return;
      var items = sorted(card.items).concat(extra || []), per = Math.max(3, Math.floor(avail / MIN)), n = Math.ceil(items.length / per);
      per = Math.ceil(items.length / n);
      for (var p = 0; p < n; p++) {
        var part = items.slice(p * per, p * per + per), rh = Math.max(MIN, Math.min(MAX, avail / part.length));
        var sub = '<span>' + esc(card.hours ? card.hours.txt : '') + '</span><span>' + (n > 1 ? (p + 1) + '/' + n : '') + '</span>';
        P.push({ k: kind, sec: CFG.sec + 1, html: '<div class="jl-pg jl-list">' + head(title, count(card), card.items.length, kind, sub) +
          '<div class="jl-rows">' + part.map(function (it, i) {
            var gap = i > 0 && (part[i - 1].s === 'on' && it.s !== 'on' && !it.x || it.x && !part[i - 1].x);
            return row(it, it.x ? 'misc' : kind, rh, gap);
          }).join('') + '</div></div>' });
      }
    }
    // 1) pregled: brojke i vrijeme (na niskom ekranu zbijeno; na vrlo niskom vrijeme ide na svoj ekran)
    var tight = H < 330 * u, split = H < 250 * u, mini = H < 200 * u;
    var stats = [[T.lifts, m.lifts], [T.runs, m.runs]].concat(night ? [] : [[T.kids, m.kids]]).filter(function (s) { return s[1] && s[1].items.length; });
    var wx = m.temp || m.snow ? '<div class="jl-wx"><div class="jl-wx-r">' + wxIcon(m.sky) + '<b class="jl-wx-t">' + esc(m.temp) + '<small>' + esc(m.sky) + '</small></b></div>' +
      '<div class="jl-wx-row"><span>' + esc(T.snow) + '<b>' + esc(m.snow || '–') + '</b></span><span>' + esc(T.wind) + '<b>' + esc(m.wind || '–') + '</b></span></div></div>' : '';
    P.push({ k: 'over', sec: CFG.sec, html: '<div class="jl-pg jl-ov' + (tight ? ' is-tight' : '') + (mini ? ' is-mini' : '') + '"><div class="jl-ov-top"><div class="jl-kick">' + esc(night ? T.tonight : T.today) + '</div><div class="jl-stats">' +
      stats.map(function (s) {
        var on = count(s[1]), tot = s[1].items.length;
        return '<div class="jl-stat' + (on ? ' has-on' : '') + '"><div class="jl-stat-r"><span class="jl-stat-l">' + esc(s[0]) + '</span><span class="jl-stat-v"><b>' + on + '</b>/' + tot + '</span></div>' +
          '<i class="jl-meter"><s style="width:' + (tot ? Math.round(on / tot * 100) : 0) + '%"></s></i></div>';
      }).join('') + '</div></div>' + (split ? '' : wx) + '</div>' });
    if (split && wx) P.push({ k: 'wx', sec: CFG.sec - 2, html: '<div class="jl-pg jl-ov is-tight">' + wx + '</div>' });
    // 2) obavještenje odmah poslije pregleda
    if (CFG.poruka) P.push({ k: 'msg', sec: CFG.sec + 2, html: '<div class="jl-pg jl-msg"><div class="jl-kick">' + GLYPH.warn + esc(T.notice) + '</div><p>' + esc(CFG.poruka) + '</p></div>' });
    // 3) žičare, 4) staze (po potrebi više ekrana)
    lists(m.lifts, 'lifts', T.lifts);
    lists(m.runs, 'runs', T.runs);
    // 5) ski vrtići, pa ostalo (snowboard park, ski bike, sankalište) sa svojim radnim vremenom
    if (!night) {
      var extra = m.misc.map(function (c) { return { name: c.title || c.items[0].name, s: c.items[0].s, hours: c.hours ? c.hours.txt : '', x: 1 }; });
      if (m.kids && m.kids.items.length) lists(m.kids, 'kids', T.kids, extra);
      else if (extra.length) lists({ items: [], hours: null }, 'kids', T.kids, extra);
    }
    return P;
  }

  /* ---------- crtanje ---------- */
  root.innerHTML = '<div class="jl"><div class="jl-top"><img class="jl-logo" alt="Olimpijski centar Jahorina" src="' + esc(CFG.logo) + '">' +
    '<div class="jl-clock"><b class="jl-time"></b><span class="jl-date"></span></div></div>' +
    '<div class="jl-head"><span class="jl-ski"><i></i>' + T.ski + '</span><span class="jl-mode"></span></div>' +
    '<div class="jl-stage"><div class="jl-pg jl-wait is-on">' + esc(T.loading) + '</div></div>' +
    '<div class="jl-foot"><div class="jl-prog"></div><div class="jl-meta"><span>' + T.site + '</span><span class="jl-upd"></span></div></div></div>';
  function $(s) { return root.querySelector(s); }

  function clock() {
    var L = local(now());
    $('.jl-time').innerHTML = L.h + ':' + L.min;
    $('.jl-date').innerHTML = esc(T.days[L.wd] || '') + ' ' + L.d + '.' + L.m + '.';
  }
  function render() {
    var night = mode() === 'noc', m = night ? DATA.noc : DATA.dan;
    if (!m) return;
    var hrs = m.hours || (m.lifts && m.lifts.hours);
    $('.jl-mode').innerHTML = esc(night ? T.night : T.day) + (hrs ? ' · <b>' + esc(hrs.txt) + '</b>' : '');
    var upd = $('.jl-upd'), L = m.ts ? local(m.ts) : null, old = m.ts && now() - m.ts > 12 * 3600e3;
    upd.innerHTML = L ? esc(T.upd) + ' ' + (old ? L.d + '.' + L.m + '. ' : '') + L.h + ':' + L.min : '';
    tog(upd, 'is-old', !!old);
    var sig = JSON.stringify([night, m, CFG.poruka, root.clientWidth, root.clientHeight]);
    if (sig === SIG) return;   // ništa novo: ekran koji je na redu ostaje
    SIG = sig;
    pages = build(m, night);
    $('.jl-stage').innerHTML = pages.map(function (p) { return p.html; }).join('');
    $('.jl-prog').innerHTML = pages.map(function () { return '<i><s></s></i>'; }).join('');
    cur = cur < pages.length ? cur : 0;
    show(cur);
  }
  function show(k) {
    cur = k;
    var els = root.querySelectorAll('.jl-stage .jl-pg'), bars = root.querySelectorAll('.jl-prog i'), sec = (pages[k] && pages[k].sec) || CFG.sec;
    each(els, function (e, j) { tog(e, 'is-on', j === k); });
    each(bars, function (b, j) {
      tog(b, 'is-done', j < k); tog(b, 'is-on', false);
      if (j === k) {
        var s = b.firstChild; s.style.webkitAnimationDuration = s.style.animationDuration = sec + 's';
        void b.offsetWidth; tog(b, 'is-on', true);
      }
    });
    clearTimeout(timer);
    if (pages.length > 1) timer = setTimeout(function () { show((cur + 1) % pages.length); }, sec * 1000);
  }

  var fails = 0;
  function load() {
    var left = CFG.noc ? 2 : 1, err = null;
    function fin() {
      if (--left) return;
      if (err && !DATA.dan && !DATA.noc) {
        fails++;
        if (w.console) console.warn('[Jahorina LED]', err);
        $('.jl-stage').innerHTML = '<div class="jl-pg jl-wait is-on">' + esc(T.fail) + '</div>';
      } else { fails = err ? fails + 1 : 0; render(); }
      setTimeout(load, fails ? 30000 : 60000);
    }
    get(CFG.dan, function (m) { DATA.dan = m; fin(); }, function (e) { err = e; fin(); });
    if (CFG.noc) get(CFG.noc, function (m) { DATA.noc = m; fin(); }, function () { fin(); });
  }

  clock(); setInterval(clock, 10000);
  load();
  setInterval(function () { if (DATA.dan || DATA.noc) render(); }, 60000);   // prelaz dan ↔ noć i bez novih podataka
  var rt = 0;
  w.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { styles(); SIG = ''; render(); }, 200); });
  // LED plejer radi danima: jednom u 6 h učita stranicu ispočetka (nova verzija, bez nagomilavanja)
  if (!EDIT) setTimeout(function () { location.reload(); }, 6 * 3600e3);
})(window, document);
