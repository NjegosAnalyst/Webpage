// Simulacija LED stranice (sajt se iz cloud okruženja ne testira uživo).
// Playwright presreće oc-jahorina.com: stranica sa ostacima teme, WordPress REST (snimak stranica Ski info i
// Noćno skijanje info iz test/), skripta i logo sa „CDN-a“, fontovi lokalno. Sat se namješta (page.clock).
// Pokretanje: node test-led.js [folder-za-screenshotove] [folder-sa-fontovima]
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUT = process.argv[2] || path.join(__dirname, 'screenshots');
const FONTS = process.argv[3] || '';
const REPO = path.resolve(__dirname, '..');
const SITE = 'https://www.oc-jahorina.com';
const CDN = 'https://cdn.jsdelivr.net/gh/NjegosAnalyst/Webpage@test/';
fs.mkdirSync(OUT, { recursive: true });
const FIX = { 'ski-info': fs.readFileSync(path.join(__dirname, 'test/ski-info.json'), 'utf8'), 'nocno-skijanje-info': fs.readFileSync(path.join(__dirname, 'test/nocno-skijanje-info.json'), 'utf8') };
// podaci snimljeni 29.12.2026. u 08:26 (data-timestamp 1798529218)
const T0 = 1798529218 * 1000;

// LED stranica na sajtu: šablon bez zaglavlja, ali tema i naši globalni snippeti i dalje ubacuju svoje (oponašano)
function page(attrs, editor) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
  <style>body{margin:8px;font-family:Arial;background:transparent;color:#626262} h2{color:#161922!important}
  .site-footer{padding:40px;background:#0A1120;color:#fff} .fixed-header{position:fixed;top:0;left:0;right:0;height:60px;background:#123;z-index:9999}
  .elementor-widget-container{max-width:234px}</style></head>
  <body class="page-id-13750${editor ? ' elementor-editor-active' : ''}"><div class="fixed-header">header</div>
  <div class="elementor"><div class="elementor-widget-container"><div id="jl-led" ${attrs || ''}></div>
  <script src="${CDN}jahorina-led/ski-info-led.js"></script></div></div>
  <footer class="site-footer">AD Olimpijski centar Jahorina · footer</footer></body></html>`;
}

async function open(browser, o) {
  const ctx = await browser.newContext({ viewport: { width: o.w, height: o.h }, deviceScaleFactor: o.dpr || 2 });
  const p = await ctx.newPage();
  const errors = [], requests = [];
  p.on('pageerror', (e) => errors.push(String(e)));
  p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await p.clock.install({ time: o.time || T0 + 5 * 60e3 });
  // stari pregledač u LED programu: bez fetch, Intl, DOMParser i document.currentScript (Promise ostaje: treba Playwrightu; skripta ga ne koristi)
  if (o.old) await p.addInitScript(() => { delete window.fetch; window.Intl = undefined; window.DOMParser = undefined;
    Object.defineProperty(Document.prototype, 'currentScript', { get: () => null }); });
  await p.route('**/*', async (rt) => {
    const url = rt.request().url(), u = new URL(url);
    if (u.host === 'fonts.googleapis.com') return FONTS ? rt.fulfill({ contentType: 'text/css', body: fs.readFileSync(path.join(FONTS, 'fonts.css'), 'utf8') }) : rt.abort();
    if (u.host === 'fonts.gstatic.com') { const f = path.join(FONTS, u.pathname.slice(1).replace(/\//g, '_')); return FONTS && fs.existsSync(f) ? rt.fulfill({ contentType: 'font/woff2', body: fs.readFileSync(f) }) : rt.abort(); }
    if (url.startsWith(CDN)) {
      const f = path.join(REPO, url.slice(CDN.length).split('?')[0]);
      return fs.existsSync(f) ? rt.fulfill({ contentType: f.endsWith('.js') ? 'application/javascript; charset=utf-8' : 'image/png', body: fs.readFileSync(f) }) : rt.fulfill({ status: 404, body: '' });
    }
    if (u.origin !== SITE) return rt.abort();
    const rest = u.searchParams.get('rest_route') || (u.pathname.match(/\/wp-json(\/.*)$/) || [])[1];
    if (rest) {
      requests.push(url);
      if (o.rest === 'fail') return rt.fulfill({ status: 503, body: 'nedostupno' });
      const slug = u.searchParams.get('slug');
      let body = FIX[slug] || '[]';
      if (o.stale) body = body.replace(/data-timestamp=\\"\d+\\"/, 'data-timestamp=\\"' + Math.round((T0 - 26 * 3600e3) / 1000) + '\\"');
      return rt.fulfill({ contentType: 'application/json; charset=utf-8', headers: { Date: new Date(o.time || T0 + 5 * 60e3).toUTCString() }, body });
    }
    return rt.fulfill({ contentType: 'text/html; charset=utf-8', body: page(o.attrs, o.editor) });
  });
  await p.goto(SITE + (o.en ? '/en' : '') + '/ski-info-jahorina-led-display-256px/');
  return { p, ctx, errors, requests };
}

let fails = 0;
function check(name, ok, info) {
  console.log((ok ? '  ok   ' : '  NIJE ') + name + (info !== undefined ? '  → ' + JSON.stringify(info) : ''));
  if (!ok) fails++;
}

// stanje svih ekrana: šta je na kom ekranu i da li išta izlazi iz okvira
async function snapshot(p) {
  return p.evaluate(() => {
    const R = document.getElementById('jl-led'), stage = R.querySelector('.jl-stage').getBoundingClientRect();
    const pages = [...R.querySelectorAll('.jl-stage .jl-pg')].map((pg) => {
      pg.style.transition = 'none'; pg.classList.add('is-on');   // privremeno vidljiv, da se izmjeri
      const over = [...pg.querySelectorAll('*')].filter((e) => { const b = e.getBoundingClientRect(); return b.height && (b.bottom > stage.bottom + 0.5 || b.right > stage.right + 0.5 || b.left < stage.left - 0.5); }).length;
      const nm = [...pg.querySelectorAll('.jl-nm')].filter((e) => e.scrollWidth > e.clientWidth + 1).map((e) => e.textContent);
      const info = { cls: pg.className.replace(' is-on', ''), title: (pg.querySelector('.jl-lt,.jl-kick') || {}).textContent, count: (pg.querySelector('.jl-lc') || {}).textContent,
        rows: pg.querySelectorAll('.jl-row').length, on: pg.querySelectorAll('.jl-row.is-on').length, over, cut: nm };
      pg.classList.remove('is-on'); pg.style.transition = '';
      return info;
    });
    const r = R.getBoundingClientRect();
    return { rect: [r.left, r.top, r.width, r.height], vw: innerWidth, vh: innerHeight, scroll: document.documentElement.scrollHeight - innerHeight,
      pos: getComputedStyle(R).position, z: getComputedStyle(R).zIndex, time: R.querySelector('.jl-time').textContent, date: R.querySelector('.jl-date').textContent,
      mode: R.querySelector('.jl-mode').textContent, upd: R.querySelector('.jl-upd').textContent, old: R.querySelector('.jl-upd').classList.contains('is-old'),
      prog: R.querySelectorAll('.jl-prog i').length, pages, font: getComputedStyle(R.querySelector('.jl-nm') || R).fontFamily };
  });
}
async function shootAll(p, prefix, n) {
  for (let k = 0; k < n; k++) {
    await p.evaluate((k) => { [...document.querySelectorAll('#jl-led .jl-pg')].forEach((e, j) => { e.style.transition = 'none'; e.classList.toggle('is-on', j === k); }); }, k);
    await p.screenshot({ path: path.join(OUT, `${prefix}-${k + 1}.png`) });
  }
}

(async () => {
  const browser = await chromium.launch();

  console.log('256 × 512, dnevno skijanje (podaci 29.12. 08:26)');
  let { p, ctx, errors, requests } = await open(browser, { w: 256, h: 512 });
  await p.waitForSelector('#jl-led .jl-ov');
  await p.evaluate(() => document.fonts.ready);
  let s = await snapshot(p);
  check('panel preko cijelog ekrana, iznad svega, bez skrolovanja', s.rect.join() === '0,0,256,512' && s.pos === 'fixed' && +s.z >= 2147483000 && s.scroll <= 0, s);
  const solo = await p.evaluate(() => [...document.body.children].filter((e) => e.id !== 'jl-led' && e.tagName !== 'SCRIPT' && getComputedStyle(e).display !== 'none').map((e) => e.className || e.tagName));
  check('ostatak stranice (zaglavlje, podnožje, stari sadržaj) se ne crta', solo.length === 0, solo);
  check('sat i datum po Sarajevu', s.time === '08:31' && /^UTO 29\.12\.$/.test(s.date), [s.time, s.date]);
  check('natpis i radno vrijeme', /DNEVNO · 09:00–16:00/.test(s.mode), s.mode);
  check('vrijeme ažuriranja', s.upd === 'Ažurirano 08:26' && !s.old, s.upd);
  const titles = s.pages.map((x) => x.title + (x.count ? ' ' + x.count : '') + ' (' + x.rows + ')');
  check('ekrani: pregled, žičare, staze (2), ski vrtići + ostalo', s.pages.length === 5 && /Stanje danas/.test(titles[0]) && /Žičare 4\/14/.test(titles[1]) && /Staze 5\/25/.test(titles[2]) && /Staze 5\/25/.test(titles[3]) && /Ski vrtići 1\/4/.test(titles[4]), titles);
  check('sve žičare na jednom ekranu, prvo one koje rade', s.pages[1].rows === 14 && s.pages[1].on === 4, s.pages[1]);
  check('staze podijeljene na dva ekrana (25 redova)', s.pages[2].rows + s.pages[3].rows === 25 && s.pages[2].on === 5, [s.pages[2].rows, s.pages[3].rows]);
  check('ništa ne izlazi iz okvira, nazivi nisu odsječeni', s.pages.every((x) => !x.over && !x.cut.length), s.pages.map((x) => [x.over, x.cut]));
  check('traka napretka za svaki ekran', s.prog === 5, s.prog);
  check('font za nazive učitan', /Barlow Semi Condensed/.test(s.font), s.font);
  check('podaci sa REST-a, bez keša (vrijeme u adresi)', requests.some((r) => /slug=ski-info&_fields=content&_=\d+/.test(r)) && requests.some((r) => /slug=nocno-skijanje-info/.test(r)), requests.slice(0, 2));
  check('bez grešaka u konzoli', errors.length === 0, errors);
  await shootAll(p, 'dan-256x512', s.pages.length);
  // smjena: poslije 8 s drugi ekran, poslije još 9 s treći
  const onIdx = () => p.evaluate(() => [...document.querySelectorAll('#jl-led .jl-pg')].findIndex((e) => e.classList.contains('is-on')));
  await p.evaluate(() => { [...document.querySelectorAll('#jl-led .jl-pg')].forEach((e, j) => e.classList.toggle('is-on', j === 0)); });
  const a0 = await onIdx(); await p.clock.runFor(8100); const a1 = await onIdx(); await p.clock.runFor(9100); const a2 = await onIdx();
  check('ekrani se smjenjuju (8 s pregled, 9 s liste)', a1 === (a0 + 1) % 5 && a2 === (a0 + 2) % 5, [a0, a1, a2]);
  // osvježavanje svakih 60 s
  const n0 = requests.length; await p.clock.runFor(61000); await p.waitForTimeout(100);
  check('podaci se osvježavaju svake minute', requests.length > n0, [n0, requests.length]);
  await ctx.close();

  for (const [w, h] of [[256, 384], [256, 256], [160, 320], [388, 776], [256, 768]]) {
    console.log(`${w} × ${h}`);
    ({ p, ctx, errors } = await open(browser, { w, h }));
    await p.waitForSelector('#jl-led .jl-ov'); await p.evaluate(() => document.fonts.ready);
    s = await snapshot(p);
    const rows = s.pages.filter((x) => /Žičare/.test(x.title)).reduce((a, x) => a + x.rows, 0), runs = s.pages.filter((x) => /Staze/.test(x.title)).reduce((a, x) => a + x.rows, 0);
    check('sve žičare i staze prikazane (po potrebi na više ekrana)', rows === 14 && runs === 25, s.pages.map((x) => x.title + ' ' + x.rows));
    check('ništa ne izlazi iz okvira, nazivi nisu odsječeni', s.pages.every((x) => !x.over && !x.cut.length), s.pages.map((x) => [x.cls, x.over, x.cut]));
    check('bez grešaka', errors.length === 0, errors);
    await shootAll(p, `dan-${w}x${h}`, Math.min(s.pages.length, 3));
    await ctx.close();
  }

  console.log('256 × 384 (procjena ekrana iz LEDVISION-a), stari pregledač');
  ({ p, ctx, errors } = await open(browser, { w: 256, h: 384, old: true }));
  await p.waitForSelector('#jl-led .jl-ov'); await p.evaluate(() => document.fonts.ready);
  await p.waitForFunction(() => { const i = document.querySelector('#jl-led .jl-logo'); return i && i.complete; });
  s = await snapshot(p);
  const logo = await p.evaluate(() => { const i = document.querySelector('#jl-led .jl-logo'); return { w: i.naturalWidth, src: i.getAttribute('src') }; });
  check('radi bez fetch/Intl/DOMParser/currentScript (XHR, logo sa istog mjesta kao skripta)', s.pages.length >= 5 && logo.w > 0 && /jahorina-led\/slike\/logo\.png$/.test(logo.src), [s.pages.map((x) => x.title + ' ' + x.rows), logo]);
  check('sat bez Intl (vrijeme uređaja)', /^\d\d:\d\d$/.test(s.time) && /^UTO 29\.12\.$/.test(s.date), [s.time, s.date]);
  check('ništa ne izlazi iz okvira', s.pages.every((x) => !x.over && !x.cut.length), s.pages.map((x) => [x.cls, x.over, x.cut]));
  check('bez grešaka', errors.length === 0, errors);
  await shootAll(p, 'dan-256x384-stari', s.pages.length);
  await ctx.close();

  console.log('Noćno skijanje (17:30)');
  ({ p, ctx, errors } = await open(browser, { w: 256, h: 512, time: Date.parse('2026-12-29T16:30:00Z') }));
  await p.waitForSelector('#jl-led .jl-ov'); await p.evaluate(() => document.fonts.ready);
  s = await snapshot(p);
  check('noćni podaci i natpis', /NOĆNO · 18:00–21:00/.test(s.mode) && /Stanje večeras/.test(s.pages[0].title) && s.pages.some((x) => /Žičare 0\/5/.test(x.title + ' ' + x.count)), [s.mode, s.pages.map((x) => x.title + ' ' + x.count)]);
  check('stari podaci (od jutros) nisu „zastarjeli“ ako su mlađi od 12 h', !s.old, s.upd);
  await shootAll(p, 'noc-256x512', 2);
  await ctx.close();

  console.log('Obavještenje, zastarjeli podaci, engleski');
  ({ p, ctx, errors } = await open(browser, { w: 256, h: 512, stale: true, en: true, attrs: 'data-jezik="en" data-poruka="Zbog jakog vjetra gondola Partizan danas ne radi."' }));
  await p.waitForSelector('#jl-led .jl-msg'); await p.evaluate(() => document.fonts.ready);
  s = await snapshot(p);
  check('obavještenje je drugi ekran', /jl-msg/.test(s.pages[1].cls), s.pages.map((x) => x.cls));
  check('zastarjeli podaci: datum i narandžasto', s.old && /^Updated 28\.12\. /.test(s.upd), s.upd);
  check('engleski natpisi', /DAY · /.test(s.mode) && /Today on the slopes/.test(s.pages[0].title) && /^TUE /.test(s.date), [s.mode, s.pages[0].title, s.date]);
  await shootAll(p, 'poruka-256x512', 2);
  await ctx.close();

  console.log('REST ne radi');
  ({ p, ctx, errors } = await open(browser, { w: 256, h: 512, rest: 'fail' }));
  await p.waitForFunction(() => /nisu dostupni/.test(document.querySelector('#jl-led .jl-stage').textContent), null, { timeout: 8000 });
  check('poruka umjesto praznog ekrana', true);
  await p.screenshot({ path: path.join(OUT, 'greska.png') });
  await ctx.close();

  console.log('Elementor editor');
  ({ p, ctx, errors } = await open(browser, { w: 1200, h: 900, editor: true }));
  await p.waitForSelector('#jl-led .jl-ov');
  const ed = await p.evaluate(() => { const r = document.getElementById('jl-led').getBoundingClientRect(); return { pos: getComputedStyle(document.getElementById('jl-led')).position, w: r.width, h: r.height, ov: getComputedStyle(document.body).overflow }; });
  check('u editoru panel 256 × 512 u stranici, stranica se skroluje', ed.pos === 'relative' && ed.w === 256 && ed.h === 512 && ed.ov !== 'hidden', ed);
  await ctx.close();

  await browser.close();
  console.log(fails ? `\n${fails} provjera nije prošlo` : '\nSve provjere prošle');
  process.exit(fails ? 1 : 0);
})();
