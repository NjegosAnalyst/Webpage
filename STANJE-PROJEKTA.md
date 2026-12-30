# Stanje projekta — oc-jahorina.com redizajn

Pročitaj ovo prije rada. Komunikacija sa korisnikom: srpski, latinica, ijekavica; kratko i jasno.

## Sajt i alati
- WordPress + tema **Betheme** (BeBuilder), Elementor, **Slider Revolution 6**, **WPCode Lite**, WP Fastest Cache, UpdraftPlus. Dodaci za Elementor: HappyAddons, UAE, Prime Slider; The Events Calendar (Događaji).
- Jezici: **qTranslate-XT** (ne WPML) — ista stranica/objava nosi oba jezika u oznakama `[:SH]…[:en]…[:]`, EN je na `/en/...`.
- Elementor je **besplatna verzija** (Posts, Loop Grid i ostali Pro widgeti su zaključani).
- Početna stranica: **Početna zima** (`/pocetna-zima/`, EN `/en/pocetna-zima/`).
- **Firewall hostinga (ModSecurity)** vraća "Forbidden" kad se u WPCode snima veći kod (HTML sa formom/SVG, veći JS). Zato se veći kod drži na GitHubu i učitava preko jsDelivr (vidi Header).
- Iz cloud okruženja **ne možemo otvoriti oc-jahorina.com** (mreža blokirana) — sve se testira na simulacijama (Playwright), a korisnik šalje screenshotove.

## Vizuelni stil (tema hero-a)
- Noćna fotografija Jahorine, tamne neumorfne površine, jedan akcenat **#00B9F2** (cyan).
- Fontovi: **Archivo** (naslovi), **Barlow** (tekst). Pozadina ~#0A1120 / #0c1424.
- Klase sa prefiksom (`jh-` hero, `jf-` header/footer) da se ne sudaraju sa temom.
- Korisnik je odbacio: neumorfni redizajn v3, mraz, pahulje, skijaša, pomjeranje/savijanje cijele fotografije (Ken Burns + 3D dubina). Voli suptilne, realne detalje.
- **Za sekcije početne: `jahorina-home-sections/TEMA.md`**: tokeni, obrasci (naslov sa iscrtanim dijelom, neumorfna dugmad, noćna obrada fotografija) i način gradnje. Svaka nova sekcija ide po tim pravilima.

## Završeno i na sajtu
1. **Hero** — `jahorina-hero-v2/`
   - Prototip: `index.html`; build: `python3 build-slider-revolution.py` → `slider-revolution-spremno/` (SR) i `slider-revolution-EN-spremno/` (EN), svaki: `1-html.html` (HTML sloj), `2-css.css` (Custom CSS), `3-js.js` (Custom JS SR6).
   - SR moduli: **Jahorina Hero 2027** i **Jahorina Hero 2027 EN**. Slike u Mediji: `/wp-content/uploads/2026/09/`.
   - Efekti: ulazak naslova, ledeno iscrtavanje "Jahorine", tačka na "i" skače, živi reflektori, **zvijezde na nebu** (posljednje dodato; korisnik treba da zamijeni `3-js.js` u oba modula ako već nije).
   - Zamjena starog slajdera na početnoj ovim modulima: korisnik to radi (Betheme Page Options → Slider ili blok u stranici).
2. **Footer** — `jahorina-header-footer/wordpress/1-footer-snippet.html` (WPCode HTML snippet, Site Wide Footer). Radi.
3. **Header** — meni se čita iz WordPressa (Izgled → Izbornici), naš kod samo mijenja izgled.
   - Kod: `jahorina-header-footer/wordpress/3-header-snippet.js` (generiše `build-wordpress.py`).
   - Na sajtu je **jedan red** u WPCode JavaScript snippetu "Jahorina Header" (Site Wide Header): `3-header-loader.js` — učitava fajl sa jsDelivr, zaključan na commit (`@<hash>`) i sa **SRI integrity** hešom.
   - **Svaka izmjena headera:** izmijeni `build-wordpress.py` → `python3 build-wordpress.py` → commit + push → u loaderu zamijeni hash commita **i** `integrity` (sha384 novog fajla: `openssl dgst -sha384 -binary 3-header-snippet.js | openssl base64 -A`) → korisniku daj novi red za WPCode.
   - Desktop: podmeniji na prelazak miša, dublji nivoi se otvaraju sa strane. Telefon: harmonika, dodir na stavku otvara podstavke, vlastita stranica stavke je prvi link.

## Sekcije početne ispod hero-a
- Prijedlog izgleda svih sekcija: `jahorina-home-sections/index.src.html` (artifact "Jahorina početna — ispod hero-a"). Redoslijed: Danas na Jahorini → Obavještenja i vijesti → Događaji → Uživaj i van staze → Planina u brojkama → Pratite Jahorinu. Prijedlog je polazna tačka; konačan izgled je po `TEMA.md` (premium, minimalistički, blag neumorfizam).

### 1. Obavještenja i vijesti — urađeno, radi na HERO TEST
- Kod: `jahorina-home-sections/vijesti/` (`vijesti.js`, test `test-vijesti.js`, red za widget `elementor-html-widget.html` iz `napravi-widget.py`, pregled `pregled/napravi-pregled.py`).
- Čita **samo kategoriju Vijesti** (`/category/vijesti/`) preko WP REST API-ja. Objave se dodaju u WordPressu kao i do sada.
- Izgled (korisnik tražio): **slajder sa 5 najnovijih vijesti**, jedna u kadru preko cijele kartice: fotografija sa tamnim prelazom, datum, naslov, izvod i blago neumorfno cyan dugme „Pročitaj više“ sa strelicom u plitkom udubljenom krugu. Dole desno je tihi neumorfni panel: brojevi 01–05 u plitkom žlijebu (aktivni utisnut, cyan broj + tanka cyan linija napretka), pauza i okrugle strelice. Smjena na 7 s, staje na mišu/fokusu/van ekrana; prevlačenje prstom. Naslov sekcije: „Obavještenja *i vijesti*“ (drugi dio iscrtan linijom).
- Korisnik je tražio da dugmad budu **suptilna**: ne pojačavati sjenke/sjaj.
- Sve fotografije imaju istu blagu **noćnu obradu**, da dnevne slike ne iskaču iz tona hero-a. Bez slike → noćna fotografija iz hero-a.
- Iznad naslova je samo datum. Oznaka postoji **samo za Obavještenje** (narandžasta): kad naslov ili tekst počinje sa Obavještenje/Notice. Ako je naslov samo „Obavještenje“, kao naslov se prikazuje početak teksta.
- Telefon: fotografija gore (54% kartice), tekst ispod; brojevi postaju tačkice; „Sve vijesti“ ide ispod slajdera.
- qTranslate oznake razdvaja sam kod; na `/en/` prvo pita `/en/wp-json/`, pa `/wp-json/`, pa `/?rest_route=`.
- Ako ne učita: posjetioci vide poruku i dugme „Sve vijesti“; prijavljeni admin vidi i tehnički razlog (npr. `HTTP 403 · categories`).
- **HERO TEST (6. 10. 2026):** radi, čita prave vijesti i slike. Popravljeno: bijele trake sa strane (blok se sam širi, `fit()`) i tamni naslov (Betheme `!important`). Korisnik uklanja razmak između Elementor sekcija (padding/margin/gap 0).
- **Puna širina (7. 10. 2026, korisnik: „uskladi“ sa ratrakom):** kadar `.jv-stage` je preko cijele širine kao hero (rub `--g` clamp(14px,1.6vw,22px), radius 26px, sjenka kao hero), a naslov, tekst slajda i traka se na širokim ekranima poravnaju sa sadržajem 1240px (`--in`, računa iz `100cqw`, rezerva `100vw`). Isto pravilo koristi i ratrak. Novi red za widget (@95826c1) treba zamijeniti na HERO TEST. **Prelaz vijesti → ratrak, v2 (v1 sa svjetlom preko cijele širine i tamnjenjem korisnik odbio: „nije premium“):** čist tamni razmak, ratrak pri dolasku „sjedne“ iz scale .94, meko svjetlo zalaska samo iznad sunca + topli odsjaj na ivici kadra. Pločice ratraka poravnate i manje, dugmad iste visine i fonta (korisnik: „ne izgledaju premium, nisu usklađena, font prevelik“), zatim iste širine, manja i poravnata sa panelom (korisnik: „malo ih smanji i poravnaj“). Editor je prikazivao stari stil jer se `<style>` nije osvježavao — sad se uvijek osvježi. Detalji u TEMA.md. Blok sam prekrije padding svog Elementor kontejnera (do 40px, samo kad je jedini widget u njemu), pa nema bijele trake između sekcija ni kad padding ostane 10px. fit() mjeri lijevu ivicu tek poslije širenja (radi i kad je widget centriran/Inline). Ratrak iznad kadra ima samo rub (--g), da razmak između vijesti i ratraka ne bude dupli; Elementor kontejner ratraka: padding/margin/gap 0 (inače bijela traka iznad).
- **Ostaje:** postaviti na Početna zima (HTML widget iznad starog slajdera vijesti, pa stari sakriti/obrisati) i provjeriti telefon.
- Posljednji red za widget je uvijek u `vijesti/elementor-html-widget.html`.
- **Svaka izmjena:** izmijeni `vijesti.js` → `bash ../alati/preuzmi-fontove.sh <fontovi>` (jednom) → `node test-vijesti.js <screenshotovi> <fontovi>` → commit + push → `python3 napravi-widget.py` → commit + push → korisniku novi red za HTML widget. Pregled: `python3 pregled/napravi-pregled.py` → objaviti `pregled/index.html` (+ `img/*.jpg`) na isti artifact URL.

### 2. Panoramska vožnja ratrakom — na HERO TEST ispod vijesti (zadnji red za widget @95826c1, u `ratrak/elementor-html-widget.html`)
- Kod: `jahorina-home-sections/ratrak/ratrak.js` (prefiks `jr-`, `#jr-ratrak`; galerija `#jr-lb`), test `test-ratrak.js`, red za widget `elementor-html-widget.html` iz `napravi-widget.py`, pregled `pregled/napravi-pregled.py` → artifact https://claude.ai/artifact/L7sAdcd13XrkaA4mRZ9Z5N.
- **Odbijeno:** v1 isječak ratraka + animirana scena („izuzetno loše“); v2 dvije fotografije lijevo + tekst desno na ravnoj pozadini („loše i jednostavno, mora biti premium, pogledaj hero“).
- **v3 (sada), jezikom hero-a:** jedan veliki uokvireni kadar **preko cijele širine ekrana** (korisnik: „nije puna širina“; rub sa strane clamp(14px,1.6vw,22px) kao kadar hero-a, radius 26px, sjenka kao hero; tekst se na širokim ekranima poravna sa sadržajem 1240px). Fotografija `ratrak-glavna.webp` (pejzažna 1600×1066 od korisnika, ratrak u zalasku na uređenoj stazi; 960 px kroz srcset za telefone) je **pozadina cijelog kadra** (korisnik: „uklopi u pozadinu, da nije odvojeno“) — malo uvećana i pomjerena ulijevo (img left:-24%, width:124%) da ratrak i sunce budu lijevo od teksta; tekst desno stoji na tamnom prelazu zdesna (kao naslov u hero-u), prelaz ne dopire do sunca da ostane bijelo. Obrada blaža od vijesti (saturate .9, brightness .97, plavi sloj .32), da zlatni zalazak ostane. Desno nadnaslov kao u hero-u („Doživljaj na Jahorini“), naslov u tri reda „Panoramska / vožnja / *ratrakom*“ (zadnja riječ obris), uvod, stakleni panel sa pločicama kao u hero-u (Trajanje / Polaz gondole Poljice / Po osobi, cijena na cyan pločici), dvije napomene, dugmad kao u hero-u (bijelo „Rezerviši putem maila“ + stakleno sa brojem) i rečenica o rezervaciji. Tablet (do 980 px) i telefon: fotografija preko cijele širine gore, meko prelazi u tamno, tekst ispod.
- **Ulazak (korisnik tražio „slajd in“), jednom:** kadar se podigne, fotografija uđe slijeva i izoštri se iz mraka, tekst ulazi zdesna red po red, linija nadnaslova se upali, pločice se upale jedna za drugom. ~2 s. Bez IntersectionObservera ili uz smanjeno kretanje sve je odmah vidljivo.
- **Dopune (korisnik: „uradi ovo“):**
  - GA: klik na mail/telefon/web shop → događaj `ratrak_rezervacija` (parametri `nacin`: mail | telefon | webshop, `jezik`); otvaranje galerije → `ratrak_galerija`. Ide preko `gtag` (GA4) ili `dataLayer` (GTM); bez njih se ništa ne šalje. U GA4 `ratrak_rezervacija` treba označiti kao ključni događaj (Admin → Events).
  - Web shop: `data-webshop="https://…"` u redu za widget → glavno dugme „Rezerviši online“, mail i telefon postaju sporedni. Prazno = kao sada.
  - Podešavanja u redu za widget: `data-trajanje`, `data-polazak`, `data-polazak-en`, `data-cijena` (mijenjaju pločice i cijenu za Google). Uvodna rečenica i dalje kaže „20 minuta“.
  - Galerija: dugme „Galerija“ na fotografiji (i klik na fotografiju) otvara fotografije preko cijelog ekrana (strelice, prevlačenje, Esc, fokus ostaje u galeriji). Fotografije: `data-galerija="url1, url2"`, podrazumijevano `slike/ratrak-glavna.webp`, `ratrak-1.webp`, `ratrak-2.webp`.
  - schema.org: `TouristTrip` sa ponudom (cijena iz `data-cijena`, valuta BAM) se ubacuje u `<head>`.
- Tekst je korisnikov i ostaje u kodu (korisnik: „to je taj tekst“); EN je moj prevod.
- Red za widget: `elementor-html-widget.html` (jsDelivr @commit + SRI; fotografije iz istog commita). jsDelivr se iz cloud okruženja ne može otvoriti, pa ga nisam provjerio uživo.
- **Sljedeće:** korisnik zamijeni oba reda (vijesti i ratrak @95826c1) na HERO TEST i pošalje screenshot računara i telefona; pa na Početna zima. Ako web shop ima ratrak: upisati link u `data-webshop`. U GA4 označiti `ratrak_rezervacija` kao ključni događaj.

### Sljedeće sekcije
- **3. Suvenirnica — sljedeća (korisnik 8. 10. 2026: „pripremamo novu sekciju Suvenirnica“, radi se u novom četu).**
  - Ide u istom jeziku kao hero, vijesti i ratrak (TEMA.md; uzor `ratrak/ratrak.js`: kadar preko cijele širine, fotografija kao pozadina, naslov sa iscrtanom zadnjom riječi, stakleni panel, dugmad u paru, `--gap` ritam, dolazak kadra `rise()`).
  - Stariji nacrt iz prvog sistema (Bar/Ratrak/Suvenirnica, velika kartica sa brojem): `project/Suvenirnica Sekcija.dc.html` i `chats/chat2.md` (oko reda 595) — samo za sadržaj/ideju, izgled ide po TEMA.md.
  - Od korisnika tražiti: fotografije suvenirnice i proizvoda, tekst (šta se prodaje, gdje je, radno vrijeme, cijene ako treba), link (web shop za suvenire ili stranica na sajtu), da li sadržaj postoji u WordPressu (onda čitati iz WP-a), mjesto na početnoj (vjerovatno ispod ratraka) i screenshot kako je sada napravljena ako postoji.
  - Prefiks `js-` je zauzet u praksi (JavaScript), pa koristiti `jsu-` i `#jsu-suvenirnica`.
- Događaji → Uživaj i van staze → Planina u brojkama → Pratite Jahorinu, plus Danas na Jahorini iznad vijesti. Korisnik bira kojom se nastavlja.
- Događaji: na sajtu je **The Events Calendar** (Elementor widget "Events Loop", sada „Trenutno nema događaja...“), pa podatke čitati iz njega (REST `/wp-json/tribe/events/v1/events`), ne ručno.

### Kako započeti novu sekciju (nova sesija)
1. Pročitati `STANJE-PROJEKTA.md` i `jahorina-home-sections/TEMA.md`.
2. Pogledati izgled te sekcije u `jahorina-home-sections/index.src.html`.
3. Od korisnika tražiti screenshotove kako je sekcija sada napravljena (Elementor/BeBuilder/widget, kategorija/izvor podataka).
4. Prvo pregled (artifact samo sa sekcijom), pa doterivanje po korisnikovim komentarima, pa tek onda red za Elementor i postavljanje na HERO TEST.

## LED displeji (ski info na ekranima na skijalištu)
### Ski info LED 256 px — urađeno, čeka postavljanje (29. 12. 2026)
- Stranica: „Ski info Jahorina LED display 256px“ (ID 13750, `/ski-info-jahorina-led-display-256px/`, šablon Slider Revolution bez zaglavlja). Do sada: ručna tabela u Elementor Text Editor widgetu (klase `ski-info-status-on/off`), nije mijenjana od januara 2025 — sve žičare „ne radi“ dok je Ski info pokazivao 4/14.
- Korisnik: ekran je **uspravan**, širok 256 px (visina po LEDVISION snimku vjerovatno 384); podaci **uživo iz Ski info**; **smjena ekrana**.
- Kod: `jahorina-led/ski-info-led.js` (prefiks `jl-`, `#jl-led`), test `test-led.js` (snimak podataka u `test/`), red za widget `napravi-widget.py` → `elementor-html-widget.html`, pregled `pregled/napravi-pregled.py` → artifact https://claude.ai/artifact/WDrniqPbxD7YwFFQE9zsK6.
- Izvor podataka: plugin **oc-dsi** (nije naš) crta stranicu Ski info (`/ski-info/`, ID 9950) i Noćno skijanje info (`nocno-skijanje-info`, ID 25875); panel čita `content.rendered` preko REST-a (`/wp-json/wp/v2/pages?slug=…&_fields=content&_=vrijeme`, rezerva `?rest_route=`) i iz njega klase `oc-dsi-*` (kartice `oc-dsi-card--zicare/staze/ski_vrtic/…`, stavke `oc-dsi-item oc-dsi-on/off`, `oc-dsi-diff-dot-plava/crvena/crna`, `data-timestamp`, vrijeme/snijeg/vjetar). Ako plugin promijeni oznake, panel treba prilagoditi.
- Izgled: crna podloga (LED), logo, sat i datum (Sarajevo, ispravka po zaglavlju Date servera), „SKI INFO · DNEVNO/NOĆNO · radno vrijeme“; ekrani: pregled (brojke + vrijeme/snijeg/vjetar) → obavještenje (ako je `data-poruka`) → žičare → staze (po potrebi više ekrana) → ski vrtići + snowboard park/ski bike/sankalište. Status: zeleni krug ✓ radi, crveni ✕ ne radi, narandžasti ! (ako plugin pošalje pripremu/vjetar…); ono što radi ide prvo. Sve u jedinicama širine (256 = 1:1), redovi 22–30 px, liste se same dijele po visini ekrana.
- Dan/noć (korisnik 30. 12. 2026): prelaz ostaje na kraju dnevnog skijanja (16 h), noćni prikaz **bez sankališta** (i bez ekrana ski vrtići/ostalo).
- Ponašanje: podaci svakih 60 s (30 s poslije greške, zadržava posljednje stanje), noćni režim od kraja dnevnog do 15 min poslije kraja noćnog skijanja, „Ažurirano“ narandžasto kad su podaci stariji od 12 h, stranica se sama ponovo učita svakih 6 h; u Elementor editoru panel je 256 × 512 u stranici (može se uređivati).
- **LEDVISION (30. 12. 2026, snimak sa LED računara preko AnyDeska):** LED ekranom upravlja LEDVISION 6.9 (Linsn) na Windows računaru: program „Normal Page 1 → Webpage Window → Webpage“, URL ove LED stranice, Duration 0:00:05, Start X/Y 0, „No Zoom“. LED izlaz gore lijevo na ekranu računara, po odnosu stranica **256 × 384** (procjena). Prikazivao je podnožje sajta, ne tabelu. Ugrađeni pregledač može biti star → skripta je bez fetch/Promise/CSS promjenljivih/inset/grid/gap (test sa „starim pregledačem“). Preporuke korisniku: Duration dugo (npr. 23:59:59), da LEDVISION ne učitava stranicu svakih 5 s; Webpage Window preko cijelog LED-a (0, 0, 256 × 384); sačuvati program.
- **Sljedeće:** korisnik na stranici 13750 zamijeni Text Editor sa tabelom Elementor HTML widgetom sa redom iz `jahorina-led/elementor-html-widget.html` i pošalje fotografiju/snimak LED ekrana; saznati tačnu visinu ekrana (fino podešavanje). Kasnije isto za ostale LED stranice (160 px, ski vrtići, temperatura, ljetni 160/256/388 px).

## Linkovi
- Repo: https://github.com/NjegosAnalyst/Webpage (grana `main`, javan)
- Pregled vijesti (artifact): https://claude.ai/artifact/YVHQy2joUTm9avVS1mP3Wv
- Društvene mreže: FB https://www.facebook.com/JahorinaOC/?locale=sr_RS · YT https://www.youtube.com/@jahorinaoc · IG https://www.instagram.com/jahorina/ · TikTok https://www.tiktok.com/@jahorinaoc
