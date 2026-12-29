/* Ski info Jahorina — LED panel (uspravan ekran, npr. 256 × 512 px; radi i na drugim širinama i visinama).
   Ugradnja: na LED stranici (šablon bez zaglavlja) Elementor HTML widget sa redom iz napravi-widget.py:
     <div id="jl-led"></div> + ova skripta sa jsDelivr-a (zaključana na commit + SRI).
   Podaci: uživo sa stranice „Ski info“ (WordPress REST, isti plugin koji crta /ski-info/), osvježavanje svakih 60 s.
   Od kraja dnevnog skijanja do kraja noćnog prikazuje „Noćno skijanje info“.
   Podešavanja (atributi na #jl-led, sve neobavezno):
     data-dan="ski-info"  data-noc="nocno-skijanje-info"   slug stranica sa podacima („data-noc=""“ = bez noćnog)
     data-jezik="en"       engleski natpisi i podaci sa /en/
     data-poruka="…"       obavještenje na posebnom ekranu (narandžasto); prazno = nema
     data-mod="dan|noc"    uvijek dnevno / uvijek noćno (inače samo po radnom vremenu)
     data-trajanje="8"     sekundi po ekranu */
(function (w, d) {
  'use strict';
  var root = d.getElementById('jl-led');
  if (!root || root.__jl) return;
  root.__jl = 1;

  /* ---------- podešavanja i natpisi ---------- */
  var HERE = (d.currentScript && d.currentScript.src || '').replace(/[^\/]*$/, '');
  function opt(k, def) { var v = root.getAttribute('data-' + k); return v == null ? def : v; }
  var EN = opt('jezik', '') === 'en';
  var CFG = {
    dan: opt('dan', 'ski-info') || 'ski-info', noc: opt('noc', 'nocno-skijanje-info'),
    poruka: (opt('poruka', '') || '').trim(), mod: opt('mod', 'auto'),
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
  var EDIT = !!(d.body && d.body.classList.contains('elementor-editor-active')) || /[?&]elementor-preview=/.test(location.search);

  /* ---------- izgled: @N = N piksela na ekranu širine 256 (sve se skalira sa širinom) ---------- */
  var CSS = [
    '#R{all:initial;display:block;position:fixed;inset:0;z-index:2147483000;overflow:hidden;background:#000;color:#fff;',
    "font:600 @12/1.2 'Barlow Semi Condensed','Barlow','Arial Narrow',Arial,sans-serif;-webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}",
    '#R.jl--edit{position:relative;inset:auto;width:256px;height:512px;margin:0 auto}',
    '#R *{box-sizing:border-box;margin:0;padding:0;border:0;font:inherit;color:inherit;letter-spacing:inherit;text-transform:inherit;line-height:inherit;text-decoration:none;list-style:none;background:none;box-shadow:none;text-shadow:none}',
    '#R .jl{position:absolute;inset:0;display:flex;flex-direction:column;padding:@9 @10 @7}',
    /* zaglavlje: logo, sat i datum; ispod natpis SKI INFO i radno vrijeme */
    '#R .jl-top{display:flex;align-items:center;justify-content:space-between;gap:@8;flex:none}',
    '#R .jl-logo{display:block;height:@32;width:auto;max-width:62%}',
    '#R .jl-clock{display:flex;flex-direction:column;align-items:flex-end;gap:@2}',
    "#R .jl-time{font:800 @25/1 'Archivo',Arial,sans-serif;letter-spacing:-.01em;font-variant-numeric:tabular-nums}",
    "#R .jl-date{font:700 @10/1 'Archivo',Arial,sans-serif;letter-spacing:@1;color:rgba(255,255,255,.62)}",
    '#R .jl-head{display:flex;align-items:center;justify-content:space-between;gap:@6;flex:none;margin-top:@9;padding:@6 0 @6;border-top:@1 solid rgba(255,255,255,.16);border-bottom:@1 solid rgba(255,255,255,.16)}',
    "#R .jl-ski{display:flex;align-items:center;gap:@6;white-space:nowrap;font:800 @12/1 'Archivo',Arial,sans-serif;letter-spacing:@2.4;color:#00B9F2}",
    '#R .jl-ski::before{content:"";width:@3;height:@12;border-radius:@2;background:#00B9F2}',
    "#R .jl-mode{font:700 @10/1 'Archivo',Arial,sans-serif;letter-spacing:@.8;color:rgba(255,255,255,.78);white-space:nowrap}",
    '#R .jl-mode b{color:#fff}',
    /* ekrani koji se smjenjuju */
    '#R .jl-stage{position:relative;flex:1 1 auto;min-height:0;margin-top:@8}',
    '#R .jl-pg{position:absolute;inset:0;display:flex;flex-direction:column;opacity:0;visibility:hidden;transition:opacity .45s ease,visibility 0s linear .45s}',
    '#R .jl-pg.is-on{opacity:1;visibility:visible;transition:opacity .45s ease}',
    /* pregled */
    "#R .jl-kick{font:800 @11/1 'Archivo',Arial,sans-serif;letter-spacing:@1.6;text-transform:uppercase;color:rgba(255,255,255,.62);margin-bottom:@4}",
    '#R .jl-ov{gap:@8}',
    '#R .jl-ov-top{flex:1 1 auto;min-height:0;display:flex;flex-direction:column}',
    '#R .jl-stats{flex:1 1 auto}',
    '#R .jl-stat{flex:1 1 0;align-content:center}',
    '#R .jl-stats{display:flex;flex-direction:column;gap:@7;min-height:0}',
    '#R .jl-stat{display:grid;grid-template-columns:1fr auto;align-items:end;row-gap:@5;padding:@9 @10 @10;border-radius:@8;background:#0B1528}',
    '#R .jl-stat-l{font-size:@14;font-weight:700;text-transform:uppercase;letter-spacing:@.6;align-self:center}',
    "#R .jl-stat-v{font:800 @15/1 'Archivo',Arial,sans-serif;color:rgba(255,255,255,.55);font-variant-numeric:tabular-nums}",
    '#R .jl-stat-v b{font-size:@30;color:#fff}',
    '#R .jl-stat.has-on .jl-stat-v b{color:#2BE07A}',
    '#R .jl-meter{grid-column:1/-1;height:@4;border-radius:@2;background:rgba(255,255,255,.14);overflow:hidden}',
    '#R .jl-meter s{display:block;height:100%;border-radius:inherit;background:#2BE07A}',
    '#R .jl-wx{display:grid;grid-template-columns:auto 1fr;align-items:center;column-gap:@10;row-gap:@8;padding:@10;border-radius:@8;background:#0B1528}',
    '#R .jl-wx svg{width:@30;height:@30;color:#FFC542}',
    "#R .jl-wx-t{font:800 @30/1 'Archivo',Arial,sans-serif;font-variant-numeric:tabular-nums}",
    "#R .jl-wx-t small{display:block;margin-top:@3;font:700 @11/1.1 'Barlow Semi Condensed',Arial,sans-serif;letter-spacing:@.6;text-transform:uppercase;color:rgba(255,255,255,.75)}",
    /* niži ekrani: zbijeniji pregled; vrlo niski: vrijeme na svom ekranu */
    '#R .jl-ov.is-tight .jl-stats{gap:@5}',
    '#R .jl-ov.is-tight .jl-stat{padding:@6 @9 @7;row-gap:@4}',
    '#R .jl-ov.is-tight .jl-stat-v b{font-size:@24}',
    '#R .jl-ov.is-tight .jl-wx{padding:@8;row-gap:@6}',
    '#R .jl-ov.is-tight .jl-wx svg{width:@24;height:@24}',
    '#R .jl-ov.is-tight .jl-wx-t{font-size:@24}',
    '#R .jl-ov.is-mini .jl-stat{grid-template-columns:1fr auto;padding:@4 @8}',
    '#R .jl-ov.is-mini .jl-meter{display:none}',
    '#R .jl-ov.is-mini .jl-stat-v b{font-size:@19}',
    '#R .jl-wx-row{grid-column:1/-1;display:flex;justify-content:space-between;gap:@8;padding-top:@8;border-top:@1 solid rgba(255,255,255,.14);font-size:@11;text-transform:uppercase;letter-spacing:@.6;color:rgba(255,255,255,.7)}',
    "#R .jl-wx-row b{display:block;margin-top:@2;font:800 @16/1 'Archivo',Arial,sans-serif;letter-spacing:0;text-transform:none;color:#fff}",
    /* liste (žičare, staze, ski vrtići) */
    '#R .jl-lh{display:flex;align-items:baseline;justify-content:space-between;gap:@6;flex:none}',
    "#R .jl-lt{font:800 @17/1 'Archivo',Arial,sans-serif;text-transform:uppercase;letter-spacing:@.4}",
    "#R .jl-lc{font:800 @13/1 'Archivo',Arial,sans-serif;color:rgba(255,255,255,.55);white-space:nowrap;font-variant-numeric:tabular-nums}",
    '#R .jl-lc b{color:#2BE07A;font-size:@17}',
    '#R .jl-lc span{margin-left:@3;font-family:\'Barlow Semi Condensed\',Arial,sans-serif;font-weight:700;font-size:@11;text-transform:uppercase;letter-spacing:@.6}',
    '#R .jl-ls{display:flex;justify-content:space-between;gap:@6;flex:none;margin:@5 0 @4;font-size:@10.5;font-weight:700;letter-spacing:@.8;text-transform:uppercase;color:rgba(255,255,255,.55)}',
    '#R .jl-rows{flex:1 1 auto;min-height:0}',
    '#R .jl-row{display:flex;align-items:center;gap:@8;height:var(--rh,@24);border-bottom:@1 solid rgba(255,255,255,.08)}',
    '#R .jl-row.is-gap{border-top:@1 solid rgba(255,255,255,.3)}',
    '#R .jl-st{flex:none;display:grid;place-items:center;width:@15;height:@15;border-radius:50%;background:#FF453A;color:#000}',
    '#R .jl-st svg{width:@10;height:@10}',
    '#R .jl-row.is-on .jl-st{background:#2BE07A}',
    '#R .jl-row.is-warn .jl-st{background:#FF9F0A}',
    '#R .jl-nm{flex:1 1 auto;min-width:0;font-size:@14;font-weight:700;text-transform:uppercase;letter-spacing:@.3;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '#R .jl-row.is-off .jl-nm{color:rgba(255,255,255,.5)}',
    '#R .jl-hr{flex:none;font-size:@11;font-weight:700;color:rgba(255,255,255,.6);font-variant-numeric:tabular-nums}',
    /* broj staze u boji težine (plava, crvena, crna) */
    "#R .jl-num{flex:none;display:grid;place-items:center;min-width:@24;height:@16;padding:0 @3;border-radius:@4;font:800 @10.5/1 'Archivo',Arial,sans-serif;background:#1E6BFF;color:#fff}",
    '#R .jl-num.d-crvena{background:#E5322D}',
    '#R .jl-num.d-crna{background:#000;box-shadow:inset 0 0 0 @1.5 #fff}',
    '#R .jl-num.d-zelena{background:#13A44B}',
    '#R .jl-row.is-off .jl-num{opacity:.55}',
    '#R .jl-sec{margin-top:@10}',
    /* obavještenje */
    '#R .jl-msg{justify-content:center;gap:@12;padding:@14 @12;border-radius:@8;background:#1F1405;box-shadow:inset 0 0 0 @1.5 #FF9F0A}',
    "#R .jl-msg .jl-kick{color:#FF9F0A;display:flex;align-items:center;gap:@6}",
    '#R .jl-msg p{font-size:@17;line-height:1.25;font-weight:700}',
    /* učitavanje / greška */
    '#R .jl-wait{justify-content:center;align-items:center;text-align:center;gap:@10;font-size:@14;color:rgba(255,255,255,.7)}',
    /* podnožje: koji je ekran na redu, adresa, vrijeme ažuriranja */
    '#R .jl-foot{flex:none;margin-top:@8}',
    '#R .jl-prog{display:flex;gap:@4;height:@3}',
    '#R .jl-prog i{flex:1;border-radius:@2;background:rgba(255,255,255,.16);overflow:hidden}',
    '#R .jl-prog i.is-done{background:rgba(255,255,255,.5)}',
    '#R .jl-prog i s{display:block;height:100%;width:0;background:#00B9F2}',
    '#R .jl-prog i.is-on s{animation:jlFill var(--t,8s) linear forwards}',
    '@keyframes jlFill{to{width:100%}}',
    '#R .jl-meta{display:flex;justify-content:space-between;gap:@6;margin-top:@5;font-size:@10;font-weight:700;letter-spacing:@.6;color:rgba(255,255,255,.5)}',
    '#R .jl-upd{text-transform:uppercase;white-space:nowrap}',
    '#R .jl-upd.is-old{color:#FF9F0A}'
  ].join('\n').replace(/@(\d*\.?\d+)/g, 'calc(var(--u) * $1)').replace(/#R/g, '#jl-led');

  var st = d.getElementById('jl-css');
  if (!st) { st = d.createElement('style'); st.id = 'jl-css'; (d.head || d.documentElement).appendChild(st); }
  st.textContent = CSS;
  if (!d.querySelector('link[href*="Barlow+Semi+Condensed"]')) {
    var fl = d.createElement('link'); fl.rel = 'stylesheet';
    fl.href = 'https://fonts.googleapis.com/css2?family=Archivo:wght@700;800&family=Barlow+Semi+Condensed:wght@600;700&display=swap';
    (d.head || d.documentElement).appendChild(fl);
  }
  if (EDIT) root.classList.add('jl--edit');
  else {   // samo panel: bez zaglavlja, menija i podnožja sajta, bez skrolovanja
    [d.documentElement, d.body].forEach(function (e) { if (e) e.style.setProperty('overflow', 'hidden', 'important'); });
    if (root.parentNode !== d.body) d.body.appendChild(root);
  }
  function unit() { root.style.setProperty('--u', (EDIT ? 1 : (root.clientWidth || w.innerWidth) / 256) + 'px'); }
  unit();

  /* ---------- pomoćno ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function clean(s) { return String(s || '').replace(/\s+/g, ' ').trim(); }
  function hoursIn(s) { var m = String(s || '').match(/(\d{1,2})[:.](\d{2})\s*[–—-]\s*(\d{1,2})[:.](\d{2})/); return m ? { a: +m[1] * 60 + +m[2], b: +m[3] * 60 + +m[4], txt: pad(m[1]) + ':' + m[2] + '–' + pad(m[3]) + ':' + m[4] } : null; }
  function pad(n) { n = String(n); return n.length < 2 ? '0' + n : n; }
  var SVG = function (p, vb) { return '<svg viewBox="' + (vb || '0 0 16 16') + '" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; };
  var GLYPH = { on: SVG('<path d="M3.4 8.6l2.9 2.9 6.3-7"/>'), off: SVG('<path d="M4.4 4.4l7.2 7.2M11.6 4.4l-7.2 7.2"/>'), warn: SVG('<path d="M8 3.6v5.2M8 12.2v.2"/>') };
  var WX = {
    sun: SVG('<circle cx="12" cy="12" r="4.4"/><path d="M12 2.6v2.4M12 19v2.4M2.6 12h2.4M19 12h2.4M5.4 5.4l1.7 1.7M16.9 16.9l1.7 1.7M5.4 18.6l1.7-1.7M16.9 7.1l1.7-1.7"/>', '0 0 24 24').replace('stroke-width="2.6"', 'stroke-width="2"'),
    cloud: SVG('<path d="M7 18.5h10a4 4 0 0 0 .6-7.95A5.5 5.5 0 0 0 7.1 9.4 4.6 4.6 0 0 0 7 18.5z"/>', '0 0 24 24').replace('stroke-width="2.6"', 'stroke-width="2"'),
    snow: SVG('<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.5 4.6L12 7l2.5-2.4M9.5 19.4L12 17l2.5 2.4"/>', '0 0 24 24').replace('stroke-width="2.6"', 'stroke-width="2"'),
    fog: SVG('<path d="M4 9h16M3 13h18M5 17h14"/>', '0 0 24 24').replace('stroke-width="2.6"', 'stroke-width="2"')
  };
  function wxIcon(s) {
    s = String(s || '').toLowerCase();
    if (/snij|sni[jy]e|snow|mećav|susnj/.test(s)) return WX.snow;
    if (/magl|fog|mist/.test(s)) return WX.fog;
    if (/obla|cloud|kiš|rain|overcast/.test(s)) return WX.cloud;
    return WX.sun;
  }

  // vrijeme po Sarajevu (i kad sat uređaja nije tačan: ispravka iz zaglavlja Date odgovora servera)
  var skew = 0;
  function now() { return Date.now() + skew; }
  function local(ms) {
    var dt = new Date(ms);
    try {
      var p = {}; new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Sarajevo', weekday: 'short', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
        .formatToParts(dt).forEach(function (x) { p[x.type] = x.value; });
      return { wd: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday), d: p.day, m: p.month, h: p.hour === '24' ? '00' : p.hour, min: p.minute };
    } catch (e) {
      return { wd: dt.getDay(), d: pad(dt.getDate()), m: pad(dt.getMonth() + 1), h: pad(dt.getHours()), min: pad(dt.getMinutes()) };
    }
  }

  /* ---------- podaci: izlaz plugina sa stranice Ski info (oc-dsi), čita se iz WordPress REST-a ---------- */
  function parse(html) {
    var doc = new DOMParser().parseFromString('<div>' + html + '</div>', 'text/html');
    var fe = doc.querySelector('.oc-dsi-frontend');
    if (!fe) return null;
    function tx(sel) { var e = fe.querySelector(sel); return e ? clean(e.textContent) : ''; }
    function strong(sel) { var e = fe.querySelector(sel + ' strong'); return e ? clean(e.textContent) : ''; }
    var t = fe.querySelector('.oc-dsi-relative-time'), hb = fe.querySelector('.oc-dsi-hours-badge');
    var m = { ts: t ? (+t.getAttribute('data-timestamp') || 0) * 1000 : 0, temp: tx('.oc-dsi-weather-temp'), sky: tx('.oc-dsi-weather-label'),
      snow: strong('.oc-dsi-weather-depth'), wind: strong('.oc-dsi-weather-wind'), hours: hoursIn(hb && hb.textContent), lifts: null, runs: null, kids: null, misc: [] };
    [].forEach.call(fe.querySelectorAll('.oc-dsi-card'), function (c) {
      var type = (c.className.match(/oc-dsi-card--([\w-]+)/) || [])[1] || '';
      var title = c.querySelector('.oc-dsi-card-title'), meta = c.querySelector('.oc-dsi-card-header-meta');
      var card = { type: type, title: clean(title && title.textContent), hours: hoursIn(meta && meta.textContent), items: [] };
      [].forEach.call(c.querySelectorAll('.oc-dsi-item'), function (li) {
        var nm = li.querySelector('.oc-dsi-item-name'), pill = li.querySelector('.oc-dsi-status-pill'), dot = li.querySelector('[class*="oc-dsi-diff-dot-"]');
        var status = clean(pill && pill.textContent), on = li.classList.contains('oc-dsi-on');
        // treće stanje (priprema, vjetar, djelimično…) ako ga plugin ikad pošalje
        var warn = /priprem|vjetar|kasn|ogranič|djelimi|prepar|wind|delay|limited|partial/i.test(status);
        card.items.push({ name: clean(nm && nm.textContent), s: warn ? 'warn' : on ? 'on' : 'off',
          diff: dot ? (dot.className.match(/oc-dsi-diff-dot-(\w+)/) || [])[1] : '' });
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
    var x = it.name.match(/^\S+\s+(\d+[a-z]?)\s*[–—-]\s*(.+?)\s*(?:\(([^)]*)\))?$/i);
    var diff = it.diff || (/plav|blue/i.test(x && x[3] || '') ? 'plava' : /crven|red/i.test(x && x[3] || '') ? 'crvena' : /crn|black/i.test(x && x[3] || '') ? 'crna' : '');
    var D = { blue: 'plava', red: 'crvena', black: 'crna', green: 'zelena' };
    return x ? { num: x[1], name: x[2], diff: D[diff] || diff } : { num: '', name: it.name, diff: D[diff] || diff };
  }

  var BASES = (EN ? ['/en/wp-json/'] : []).concat(['/wp-json/', '/?rest_route=/']);
  function get(slug) {
    var i = 0;
    function attempt() {
      var b = BASES[i], q = 'wp/v2/pages' + (b.indexOf('?') > -1 ? '&' : '?') + 'slug=' + encodeURIComponent(slug) + '&_fields=content&_=' + Date.now();
      return fetch(b + q, { cache: 'no-store', credentials: 'same-origin' }).then(function (r) {
        var dh = r.headers.get('Date'); if (dh && !isNaN(Date.parse(dh))) { var k = Date.parse(dh) - Date.now(); skew = Math.abs(k) > 90000 ? k : 0; }
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      }).then(function (a) {
        var m = a && a[0] && a[0].content && parse(a[0].content.rendered);
        if (!m) throw new Error('nema podataka · ' + slug);
        return m;
      }).catch(function (e) { if (++i < BASES.length) return attempt(); throw e; });
    }
    return attempt();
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
  function count(card) { var n = 0; card.items.forEach(function (it) { if (it.s === 'on') n++; }); return n; }
  function sorted(items) {   // prvo ono što radi, pa upozorenja, pa zatvoreno (redoslijed iz plugina ostaje u grupi)
    var R = { on: 0, warn: 1, off: 2 };
    return items.map(function (it, k) { return { it: it, k: k }; }).sort(function (a, b) { return R[a.it.s] - R[b.it.s] || a.k - b.k; }).map(function (x) { return x.it; });
  }
  function row(it, kind, hours) {
    var r = kind === 'runs' ? run(it) : null;
    return '<div class="jl-row is-' + it.s + '"><i class="jl-st">' + GLYPH[it.s] + '</i>' +
      (r && r.num ? '<b class="jl-num d-' + esc(r.diff || 'plava') + '">' + esc(r.num) + '</b>' : '') +
      '<span class="jl-nm">' + esc(r ? r.name : it.name) + '</span>' + (hours ? '<span class="jl-hr">' + esc(hours) + '</span>' : '') + '</div>';
  }
  function head(title, on, total, kind, sub) {
    return '<div class="jl-lh"><span class="jl-lt">' + esc(title) + '</span>' + (total ? '<span class="jl-lc"><b>' + on + '</b>/' + total + '<span>' + esc(T.on[kind] || '') + '</span></span>' : '') + '</div>' +
      '<div class="jl-ls">' + sub + '</div>';
  }

  // stranice sa listama: koliko redova staje zavisi od visine ekrana; red je 22–30 px (na širini 256)
  function build(m, night) {
    var P = [], u = parseFloat(root.style.getPropertyValue('--u')) || 1;
    var stage = root.querySelector('.jl-stage'), H = stage ? stage.clientHeight : 400;
    var avail = H - 46 * u, MIN = 22 * u, MAX = 30 * u;
    // items: redovi koji idu jedan za drugim; extra: redovi iza crte (snowboard park, ski bike, sankalište sa svojim vremenom)
    function lists(card, kind, title, extra) {
      if (!card || !card.items.length && !(extra && extra.length)) return;
      var items = sorted(card.items).concat(extra || []), per = Math.max(3, Math.floor(avail / MIN)), n = Math.ceil(items.length / per);
      per = Math.ceil(items.length / n);
      for (var p = 0; p < n; p++) {
        var part = items.slice(p * per, p * per + per), rh = Math.max(MIN, Math.min(MAX, avail / part.length));
        var sub = '<span>' + esc(card.hours ? card.hours.txt : '') + '</span><span>' + (n > 1 ? (p + 1) + '/' + n : '') + '</span>';
        P.push({ k: kind, sec: CFG.sec + 1, html: '<div class="jl-pg jl-list" style="--rh:' + rh.toFixed(1) + 'px">' + head(title, count(card), card.items.length, kind, sub) +
          '<div class="jl-rows">' + part.map(function (it, i) {
            var gap = i && (part[i - 1].s === 'on' && it.s !== 'on' && !it.x || it.x && !part[i - 1].x);
            return row(it, it.x ? 'misc' : kind, it.hours).replace('class="jl-row', gap ? 'class="jl-row is-gap' : 'class="jl-row');
          }).join('') + '</div></div>' });
      }
    }
    // 1) pregled: brojke i vrijeme (na niskom ekranu zbijeno; na vrlo niskom vrijeme ide na svoj ekran)
    var tight = H < 330 * u, split = H < 250 * u, mini = H < 200 * u;
    var stats = [[T.lifts, m.lifts], [T.runs, m.runs]].concat(night ? [] : [[T.kids, m.kids]]).filter(function (s) { return s[1] && s[1].items.length; });
    var wx = m.temp || m.snow ? '<div class="jl-wx">' + wxIcon(m.sky) + '<b class="jl-wx-t">' + esc(m.temp) + '<small>' + esc(m.sky) + '</small></b>' +
      '<div class="jl-wx-row"><span>' + esc(T.snow) + '<b>' + esc(m.snow || '–') + '</b></span><span style="text-align:right">' + esc(T.wind) + '<b>' + esc(m.wind || '–') + '</b></span></div></div>' : '';
    P.push({ k: 'over', sec: CFG.sec, html: '<div class="jl-pg jl-ov' + (tight ? ' is-tight' : '') + (mini ? ' is-mini' : '') + '"><div class="jl-ov-top"><div class="jl-kick">' + esc(night ? T.tonight : T.today) + '</div><div class="jl-stats">' +
      stats.map(function (s) {
        var on = count(s[1]), tot = s[1].items.length;
        return '<div class="jl-stat' + (on ? ' has-on' : '') + '"><span class="jl-stat-l">' + esc(s[0]) + '</span><span class="jl-stat-v"><b>' + on + '</b>/' + tot + '</span>' +
          '<i class="jl-meter"><s style="width:' + (tot ? Math.round(on / tot * 100) : 0) + '%"></s></i></div>';
      }).join('') + '</div></div>' + (split ? '' : wx) + '</div>' });
    if (split && wx) P.push({ k: 'wx', sec: CFG.sec - 2, html: '<div class="jl-pg jl-ov is-tight">' + wx + '</div>' });
    // 2) obavještenje odmah poslije pregleda
    if (CFG.poruka) P.push({ k: 'msg', sec: CFG.sec + 2, html: '<div class="jl-pg jl-msg"><div class="jl-kick">' + GLYPH.warn.replace('stroke-width="2.6"', 'stroke-width="2.4" style="width:1.1em;height:1.1em"') + esc(T.notice) + '</div><p>' + esc(CFG.poruka) + '</p></div>' });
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
    '<div class="jl-head"><span class="jl-ski">' + T.ski + '</span><span class="jl-mode"></span></div>' +
    '<div class="jl-stage"><div class="jl-pg jl-wait is-on">' + esc(T.loading) + '</div></div>' +
    '<div class="jl-foot"><div class="jl-prog"></div><div class="jl-meta"><span>' + T.site + '</span><span class="jl-upd"></span></div></div></div>';
  var $ = function (s) { return root.querySelector(s); };

  function clock() {
    var L = local(now());
    $('.jl-time').textContent = L.h + ':' + L.min;
    $('.jl-date').textContent = (T.days[L.wd] || '') + ' ' + L.d + '.' + L.m + '.';
  }
  function render() {
    var night = mode() === 'noc', m = night ? DATA.noc : DATA.dan;
    if (!m) return;
    var hrs = m.hours || (m.lifts && m.lifts.hours);
    $('.jl-mode').innerHTML = esc(night ? T.night : T.day) + (hrs ? ' · <b>' + esc(hrs.txt) + '</b>' : '');
    var upd = $('.jl-upd'), L = m.ts ? local(m.ts) : null, old = m.ts && now() - m.ts > 12 * 3600e3;
    upd.textContent = L ? T.upd + ' ' + (old ? L.d + '.' + L.m + '. ' : '') + L.h + ':' + L.min : '';
    upd.classList.toggle('is-old', !!old);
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
    [].forEach.call(els, function (e, j) { e.classList.toggle('is-on', j === k); });
    [].forEach.call(bars, function (b, j) {
      b.classList.toggle('is-done', j < k); b.classList.remove('is-on');
      if (j === k) { b.style.setProperty('--t', sec + 's'); void b.offsetWidth; b.classList.add('is-on'); }
    });
    clearTimeout(timer);
    if (pages.length > 1) timer = setTimeout(function () { show((cur + 1) % pages.length); }, sec * 1000);
  }

  var fails = 0;
  function load() {
    var jobs = [get(CFG.dan).then(function (m) { DATA.dan = m; }, function (e) { if (!DATA.dan) throw e; })];
    if (CFG.noc) jobs.push(get(CFG.noc).then(function (m) { DATA.noc = m; }, function () {}));
    Promise.all(jobs).then(function () { fails = 0; render(); }, function (e) {
      fails++;
      if (w.console) console.warn('[Jahorina LED]', e);
      if (!DATA.dan && !DATA.noc) $('.jl-stage').innerHTML = '<div class="jl-pg jl-wait is-on">' + esc(T.fail) + '</div>';
    }).then(function () { setTimeout(load, fails ? 30000 : 60000); });
  }

  clock(); setInterval(clock, 10000);
  load();
  setInterval(function () { if (DATA.dan || DATA.noc) render(); }, 60000);   // prelaz dan ↔ noć i bez novih podataka
  w.addEventListener('resize', function () { clearTimeout(unit.t); unit.t = setTimeout(function () { unit(); SIG = ''; render(); }, 200); });
  // LED plejer radi danima: jednom u 6 h učita stranicu ispočetka (nova verzija, bez nagomilavanja)
  if (!EDIT) setTimeout(function () { location.reload(); }, 6 * 3600e3);
})(window, document);
