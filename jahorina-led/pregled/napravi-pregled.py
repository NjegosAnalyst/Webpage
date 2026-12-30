#!/usr/bin/env python3
"""Pregled LED panela za korisnika (artifact): okvir 1:1 i uvećan 2×, noćni režim i druge širine.
Podaci su snimak stranica Ski info i Noćno skijanje info iz ../test/ (fetch se preusmjerava na njih).
Upotreba: python3 pregled/napravi-pregled.py → objaviti pregled/ (index.html, led.html, led-noc.html,
ski-info-led.js, ski-info.json, nocno-skijanje-info.json, slike/logo.png) kao jedan artifact iz fajlova.
"""
import pathlib, shutil

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE.parent
(HERE / 'slike').mkdir(exist_ok=True)
shutil.copy(SRC / 'ski-info-led.js', HERE / 'ski-info-led.js')
shutil.copy(SRC / 'slike/logo.png', HERE / 'slike/logo.png')
for f in ('ski-info.json', 'nocno-skijanje-info.json'):
    shutil.copy(SRC / 'test' / f, HERE / f)

LED = """<!DOCTYPE html>
<html lang="sr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LED panel</title><style>html,body{margin:0;background:#000}</style></head>
<body><div id="jl-led"%s></div>
<script>
// pregled: adrese WordPress REST-a idu na snimak podataka pored ove stranice
var F = window.fetch.bind(window);
window.fetch = function (u, o) {
  var m = String(u).match(/slug=([\\w-]+)/);
  return m ? F('./' + m[1] + '.json', { cache: 'no-store' }) : F(u, o);
};
</script>
<script src="ski-info-led.js"></script>
</body></html>
"""
(HERE / 'led.html').write_text(LED % '', encoding='utf-8')
(HERE / 'led-noc.html').write_text(LED % ' data-mod="noc"', encoding='utf-8')
(HERE / 'led-poruka.html').write_text(LED % ' data-poruka="Zbog jakog vjetra gondola Partizan danas ne radi."', encoding='utf-8')

INDEX = """<!DOCTYPE html>
<html lang="sr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>LED panel Ski info</title>
<meta name="claude:search" content="Pregled novog LED panela Ski info za Olimpijski centar Jahorina: uspravni ekran 256 piksela širine koji smjenjuje pregled, žičare, staze i ski vrtiće sa statusom u boji. Prikazan u stvarnoj veličini, uvećan, u noćnom režimu i sa obavještenjem.">
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;800&family=Barlow:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:#0a0d14;color:#e8edf5;font:16px/1.55 Barlow,system-ui,sans-serif;overflow-x:clip}
main{max-width:1240px;margin:0 auto;padding:32px 16px 56px}
h1{font:800 clamp(30px,4vw,46px)/1.05 Archivo,sans-serif;margin:0 0 12px;color:#fff}
p.lead{max-width:68ch;margin:0 0 28px;color:#b9c3d3}
.row{display:flex;flex-wrap:wrap;gap:28px;align-items:flex-start}
figure{margin:0}
figcaption{margin-top:10px;font-size:14px;color:#9aa6b8;max-width:280px}
figcaption b{display:block;color:#fff;font-weight:600;font-size:15px}
.f{display:block;border:0;background:#000;border-radius:6px;box-shadow:0 0 0 1px #263044}
.zoom{width:512px;height:768px;overflow:hidden;border-radius:6px;box-shadow:0 0 0 1px #263044}
.zoom iframe{width:256px;height:384px;transform:scale(2);transform-origin:0 0;border:0;display:block}
h2{font:800 22px/1.2 Archivo,sans-serif;margin:44px 0 14px;color:#fff}
ul{margin:0;padding-left:20px;color:#b9c3d3;max-width:72ch}
li{margin:4px 0}
small{display:block;margin-top:24px;color:#7d889b;font-size:13px}
@media(max-width:600px){.zoom{width:100%;height:auto;aspect-ratio:2/3}.zoom iframe{transform:scale(calc(100vw/600))}}
</style></head><body><main>
<h1>LED panel Ski info</h1>
<p class="lead">Uspravni ekran 256 × 384 piksela (procjena iz LEDVISION-a). Podaci dolaze uživo sa stranice Ski info i osvježavaju se svake minute. Ekrani se smjenjuju: pregled, žičare, staze, pa ski vrtići i ostalo. Od 16 h do kraja noćnog skijanja panel sam prelazi na noćno skijanje.</p>
<div class="row">
  <figure><div class="zoom"><iframe src="led.html" title="LED panel uvećan 2×"></iframe></div>
    <figcaption><b>Uvećano 2×</b>Isti panel, samo veći da se vide detalji.</figcaption></figure>
  <figure><iframe class="f" src="led.html" width="256" height="384" title="LED panel 256 × 384"></iframe>
    <figcaption><b>Stvarna veličina, 256 × 384</b>Ovako ga crta LED ekran, piksel za piksel.</figcaption></figure>
</div>
<h2>Noćno skijanje i obavještenje</h2>
<div class="row">
  <figure><iframe class="f" src="led-noc.html" width="256" height="384" title="Noćni režim"></iframe>
    <figcaption><b>Noćno skijanje</b>Automatski od kraja dnevnog skijanja do kraja noćnog.</figcaption></figure>
  <figure><iframe class="f" src="led-poruka.html" width="256" height="384" title="Obavještenje"></iframe>
    <figcaption><b>Obavještenje</b>Upiše se u red za Elementor (data-poruka) i ide kao drugi ekran.</figcaption></figure>
</div>
<h2>Druge veličine ekrana</h2>
<div class="row">
  <figure><iframe class="f" src="led.html" width="256" height="512" title="256 × 512"></iframe><figcaption><b>256 × 512</b>Viši ekran: sve žičare stanu na jedan ekran.</figcaption></figure>
  <figure><iframe class="f" src="led.html" width="160" height="320" title="160 × 320"></iframe><figcaption><b>160 × 320</b>Uži ekran: sve se srazmjerno smanji.</figcaption></figure>
</div>
<h2>Kako radi</h2>
<ul>
  <li>Zeleni krug sa kvačicom znači da radi, crveni sa iksom da ne radi, narandžasti da je u pripremi ili radi djelimično. Ono što radi uvijek je na vrhu liste.</li>
  <li>Radnici mijenjaju samo stranicu Ski info, kao i do sada. LED stranicu više niko ne mora dirati.</li>
  <li>Sat i datum su po sarajevskom vremenu i ispravljaju se po serveru, i kad je sat LED plejera netačan.</li>
  <li>Ako podaci nisu ažurirani duže od 12 sati, vrijeme ažuriranja u dnu postaje narandžasto.</li>
  <li>Ako podaci ne stignu, panel zadržava posljednje stanje i pokušava ponovo za 30 sekundi.</li>
</ul>
<small>Pregled koristi snimak podataka sa sajta od 29. 12. 2026. u 08:26. Na LED ekranu podaci se čitaju uživo.</small>
</main></body></html>
"""
(HERE / 'index.html').write_text(INDEX, encoding='utf-8')
print('pregled spreman:', HERE)
