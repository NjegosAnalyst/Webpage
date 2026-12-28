#!/usr/bin/env python3
"""Newsletter OC Jahorina – dizajn usklađen sa sajtom (tamna tema, Archivo/Barlow, cyan akcent)."""
import os, html

B = 'https://www.oc-jahorina.com'
UP = B + '/wp-content/uploads/2026/12/'
IMG = {'hero': UP + 'jahorina-email-hero-panorama.jpg', 'gondola': UP + 'jahorina-email-gondola-v.jpg', 'snow': UP + 'jahorina-email-snowboard-v.jpg'}
LOGO = B + '/wp-content/uploads/2026/09/logo-white-lockup.png'
SHOP = 'https://webshop.oc-jahorina.com/'

BG, BG2, SURF, LINE = '#060B16', '#0A1120', '#111A2C', 'rgba(255,255,255,0.09)'
TXT, TXT2, TXT3, ACC, ACC2 = '#FFFFFF', 'rgba(255,255,255,0.80)', 'rgba(255,255,255,0.56)', '#00B9F2', '#2CCBF8'
FD = "'Archivo',Arial,Helvetica,sans-serif"
FB = "'Barlow',Arial,Helvetica,sans-serif"


def S(name, inner):
    return f'\n<!-- ===== SEKCIJA: {name} ===== -->\n{inner}\n<!-- ===== KRAJ: {name} ===== -->\n'


def kicker(t):
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>'
            f'<td style="width:26px;padding-right:12px;vertical-align:middle"><div style="height:2px;line-height:2px;font-size:0;background:{ACC};border-radius:2px">&nbsp;</div></td>'
            f'<td style="font:600 12px/1.2 {FD};letter-spacing:2.6px;text-transform:uppercase;color:rgba(255,255,255,0.82)">{t}</td></tr></table>')


def title(a, b, size=34, ls=-1):
    second = f'<br><span style="color:{ACC2}">{b}</span>' if b else ''
    return f'<h1 style="margin:16px 0 0;font:800 {size}px/1.08 {FD};letter-spacing:{ls}px;color:{TXT}">{a}{second}</h1>'


def btn(label, url, kind='solid'):
    if kind == 'solid':
        st = (f'background:{ACC};background-image:linear-gradient(160deg,#45D6FF 0%,#00AEE6 50%,#008BC7 100%);'
              f'color:#FFFFFF;border:0')
    else:
        st = f'background:rgba(255,255,255,0.04);color:#FFFFFF;border:1px solid rgba(255,255,255,0.18)'
    return (f'<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px"><tr>'
            f'<td style="border-radius:14px;{st.split(";color")[0]}">'
            f'<a href="{url}" style="display:inline-block;padding:14px 26px;font:600 16px/1.2 {FB};text-decoration:none;border-radius:14px;{st}">{label}&nbsp;&rarr;</a>'
            f'</td></tr></table>')


def p(t, size=16):
    return f'<p style="margin:14px 0 0;font:400 {size}px/1.6 {FB};color:{TXT2}">{t}</p>'


def top(o):
    return S('0 – Gornja linija', f'''<tr><td class="px" style="padding:18px 28px 14px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td class="hm" style="font:400 12px/1.4 {FB};color:{TXT3}">{o['pre']}</td>
<td align="right" style="font:400 12px/1.4 {FB};white-space:nowrap"><a href="{{webview_url}}" style="color:{TXT3};text-decoration:underline">{o['web']}</a></td>
</tr></table></td></tr>''')


def header(o):
    links = ''.join(f'<a href="{u}" style="display:inline-block;margin-left:18px;font:600 12px/1 {FD};letter-spacing:1.6px;text-transform:uppercase;color:rgba(255,255,255,0.82);text-decoration:none">{t}</a>' for t, u in o['menu'])
    return S('1 – Zaglavlje (logo i meni)', f'''<tr><td class="px" style="padding:26px 32px 22px;background:{BG2}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
<td><a href="{o['home']}"><img src="{LOGO}" width="132" alt="Jahorina – Olimpijski centar" style="display:block;width:132px;height:auto;border:0"></a></td>
<td align="right" class="hm" style="white-space:nowrap">{links}</td>
</tr></table></td></tr>''')


def hero(o):
    return S('2 – Glavna vijest (velika slika)', f'''<tr><td style="padding:0 16px;background:{BG2}">
<img src="{o['img']}" width="568" alt="{o['alt']}" style="display:block;width:100%;max-width:568px;height:auto;border:0;border-radius:22px">
</td></tr>
<tr><td class="px" style="padding:30px 32px 38px;background:{BG2}">
{kicker(o['kicker'])}
{title(o['h'][0], o['h'][1])}
{p(o['text'])}
{btn(o['cta'], o['url'])}
</td></tr>''')


def split(o, rev=False):
    # slika je uvijek prva u kodu (na telefonu ide iznad teksta); na računaru dir="rtl" stavlja je desno
    img = (f'<td class="col" width="47%" valign="top" dir="ltr" style="padding:0;font-size:0;line-height:0">'
           f'<img src="{o["img"]}" width="268" alt="{o["alt"]}" class="ci" style="display:block;width:100%;height:auto;border:0;border-radius:{"0 21px 21px 0" if rev else "21px 0 0 21px"}"></td>')
    txt = (f'<td class="col cp" width="53%" valign="middle" dir="ltr" style="padding:26px 26px;box-sizing:border-box">'
           f'{kicker(o["kicker"])}'
           f'<h2 style="margin:14px 0 0;font:800 22px/1.15 {FD};letter-spacing:-0.4px;color:{TXT}">{o["h"]}</h2>'
           f'{p(o["text"], 15)}{btn(o["cta"], o["url"], "ghost")}</td>')
    return S(o['name'], f'''<tr><td class="px" style="padding:0 16px 16px;background:{BG2}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" dir="{'rtl' if rev else 'ltr'}" style="background:{SURF};background-image:linear-gradient(180deg,rgba(18,27,45,0.95),rgba(9,14,26,0.97));border:1px solid {LINE};border-radius:22px"><tr>
{img}{txt}
</tr></table></td></tr>''')


def cards(o):
    tds = ''.join(f'''<td class="col3" width="33%" valign="top" style="padding:6px">
<a href="{u}" style="display:block;padding:18px 16px 18px;background:{SURF};border:1px solid {LINE};border-radius:16px;text-decoration:none">
<div style="width:22px;height:2px;line-height:2px;font-size:0;background:{ACC};border-radius:2px">&nbsp;</div>
<div style="margin-top:12px;font:800 16px/1.2 {FD};letter-spacing:-0.2px;color:{TXT}">{t}</div>
<div style="margin-top:6px;font:400 13px/1.45 {FB};color:{TXT3}">{d}</div></a></td>''' for t, d, u in o['items'])
    return S('5 – Korisni linkovi (3 kartice)', f'''<tr><td class="px" style="padding:22px 26px 30px;background:{BG2}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>{tds}</tr></table></td></tr>''')


def banner(o):
    return S('6 – Poziv na akciju (baner)', f'''<tr><td class="px" style="padding:0 16px 16px;background:{BG2}">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#0D2440;background-image:radial-gradient(120% 140% at 0% 0%,rgba(0,185,242,0.35) 0%,rgba(0,185,242,0) 60%),linear-gradient(160deg,#0F2A4A 0%,#0A1120 100%);border:1px solid rgba(0,185,242,0.25);border-radius:22px"><tr>
<td align="center" style="padding:38px 28px 40px">
<div style="font:800 28px/1.1 {FD};letter-spacing:-0.8px;color:{TXT}">{o['h']}</div>
<p style="margin:12px 0 0;font:400 16px/1.55 {FB};color:{TXT2}">{o['text']}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:22px auto 0"><tr><td style="border-radius:14px;background:{ACC};background-image:linear-gradient(160deg,#45D6FF 0%,#00AEE6 50%,#008BC7 100%)">
<a href="{o['url']}" style="display:inline-block;padding:15px 30px;font:600 16px/1.2 {FB};color:#FFFFFF;text-decoration:none;border-radius:14px">{o['cta']}&nbsp;&rarr;</a></td></tr></table>
</td></tr></table></td></tr>''')


def footer(o):
    return S('7 – Podnožje (kontakt i odjava)', f'''<tr><td class="px" style="padding:30px 32px 34px;background:{BG2};border-top:1px solid {LINE}">
<img src="{LOGO}" width="110" alt="Jahorina" style="display:block;width:110px;height:auto;border:0;opacity:0.9">
<p style="margin:16px 0 0;font:400 13px/1.7 {FB};color:{TXT3}"><strong style="color:{TXT2};font-weight:600">AD Olimpijski centar Jahorina</strong><br>
Olimpijska bb, 71423 Jahorina, RS / BiH<br>
<a href="tel:+38757270003" style="color:{TXT3};text-decoration:none">+387 57 270 003</a> &middot; <a href="mailto:marketing@oc-jahorina.com" style="color:{TXT3};text-decoration:none">marketing@oc-jahorina.com</a></p>
<p style="margin:14px 0 0;font:600 13px/1 {FD};letter-spacing:1.4px;text-transform:uppercase">
<a href="https://www.instagram.com/jahorina/" style="color:{ACC};text-decoration:none;white-space:nowrap">Instagram</a>&nbsp;&nbsp;&middot;&nbsp;&nbsp;<a href="https://www.facebook.com/JahorinaOC/" style="color:{ACC};text-decoration:none">Facebook</a>&nbsp;&nbsp;&middot;&nbsp;&nbsp;<a href="{o['home']}" style="color:{ACC};text-decoration:none;white-space:nowrap">oc-jahorina.com</a></p>
<p style="margin:20px 0 0;font:400 12px/1.6 {FB};color:rgba(255,255,255,0.42)">{o['why']} <a href="{{unsubscribe_url}}" style="color:rgba(255,255,255,0.62);text-decoration:underline">{o['unsub']}</a></p>
</td></tr>''')


def wrap(o, rows):
    return f'''<!DOCTYPE html>
<html lang="{o['lang']}" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="x-apple-disable-message-reformatting">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>{o['subject']}</title>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@600;800&family=Barlow:wght@400;600&display=swap" rel="stylesheet">
<style>
body{{margin:0;padding:0;background:{BG};-webkit-text-size-adjust:100%}}
table{{border-collapse:separate}} img{{-ms-interpolation-mode:bicubic}}
a{{text-decoration:none}}
@media (max-width:620px){{
 .wrap{{width:100%!important;border-radius:0!important}}
 .px{{padding-left:18px!important;padding-right:18px!important}}
 .col{{display:block!important;width:100%!important;box-sizing:border-box!important}}
 .cp{{padding:22px 22px 26px!important}}
 .ci{{border-radius:22px 22px 0 0!important}}
 .col3{{display:block!important;width:100%!important;padding:5px 0!important}}
 .hm{{display:none!important}}
 h1{{font-size:30px!important}}
}}
</style>
</head>
<body style="margin:0;padding:0;background:{BG}">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:{BG}">{o['pre']}&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;&#847;&zwnj;&nbsp;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:{BG}"><tr><td align="center" style="padding:10px 0 30px">
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;background:{BG2};border-radius:28px;overflow:hidden">
{rows}
</table>
</td></tr></table>
</body>
</html>
'''


def build(o):
    rows = (top(o) + header(o) + hero(o['hero']) + split(o['s1']) + split(o['s2'], True)
            + cards(o['cards']) + banner(o['banner']) + footer(o))
    return wrap(o, rows)


SR_BASE = dict(lang='sr', home=B + '/', web='Otvori u pregledniku',
               why='Primate ovaj email jer ste se prijavili na newsletter na oc-jahorina.com.', unsub='Odjava',
               menu=[('Cjenovnik', B + '/cjenovnik-ski-karata-sezona-2026-27/'), ('Ski info', B + '/ski-info/'), ('Kupi kartu', SHOP)],
               cards=dict(items=[('Ski info', 'Staze, žičare i snijeg danas', B + '/ski-info/'),
                                 ('Kamere uživo', 'Pogledajte Jahorinu prije polaska', B + '/jahorina-tv-web-kamere/'),
                                 ('Prognoza', 'Vrijeme za naredne dane', B + '/vremenska-prognoza/')]))
EN_BASE = dict(lang='en', home=B + '/en/', web='View in browser',
               why='You are receiving this email because you subscribed to the newsletter on oc-jahorina.com.', unsub='Unsubscribe',
               menu=[('Prices', B + '/en/cjenovnik-ski-karata-sezona-2026-27/'), ('Ski info', B + '/en/ski-info/'), ('Buy a pass', SHOP)],
               cards=dict(items=[('Ski info', 'Slopes, lifts and snow today', B + '/en/ski-info/'),
                                 ('Live cams', 'See Jahorina before you go', B + '/en/jahorina-tv-web-kamere/'),
                                 ('Forecast', 'Weather for the coming days', B + '/en/vremenska-prognoza/')]))

EMAILS = {
 1: dict(SR_BASE, subject='Dobrodošli u newsletter OC Jahorina',
         pre='Hvala na prijavi! Evo kako da najlakše isplanirate skijanje na Jahorini.',
         hero=dict(img=IMG['hero'], alt='Panorama Jahorine', kicker='Dobrodošli', h=('Hvala,', '{contactfield=firstname|dragi skijaši}! ❄️'),
                   text='Drago nam je što ste sa nama. Od sada prvi saznajete za akcije na ski karte, otvaranje sezone, koncerte i događaje na Jahorini.',
                   cta='Kupi ski kartu online', url=SHOP),
         s1=dict(name='3 – Vijest 2 (slika lijevo)', img=IMG['gondola'], alt='Gondola na Jahorini', kicker='Staze i žičare', h='54 km staza i 14 žičara',
                 text='Pratite stanje staza, žičara i snijega svakog dana na našem sajtu.', cta='Ski info', url=B + '/ski-info/'),
         s2=dict(name='4 – Vijest 3 (slika desno)', img=IMG['snow'], alt='Snowboard na Jahorini', kicker='Dnevno i noćno', h='Skijanje od jutra do večeri',
                 text='Dnevno skijanje od 9 do 16 h, noćno od 18 do 21 h. Pogledajte cijene ski karata za sezonu 2026/27.', cta='Cjenovnik', url=B + '/cjenovnik-ski-karata-sezona-2026-27/'),
         banner=dict(h='Kupite ski kartu online', text='Preskočite red na kasi. Vidimo se na stazama!', cta='Kupi kartu online', url=SHOP)),
 2: dict(EN_BASE, subject='Welcome to the OC Jahorina newsletter',
         pre='Thanks for subscribing! Here is the easiest way to plan your ski trip to Jahorina.',
         hero=dict(img=IMG['hero'], alt='Jahorina panorama', kicker='Welcome', h=('Thank you,', '{contactfield=firstname|dear skiers}! ❄️'),
                   text='We are glad to have you with us. From now on you will be the first to know about ski pass offers, the season opening, concerts and events on Jahorina.',
                   cta='Buy your ski pass online', url=SHOP),
         s1=dict(name='3 – Vijest 2 (slika lijevo)', img=IMG['gondola'], alt='Gondola on Jahorina', kicker='Slopes &amp; lifts', h='54 km of slopes and 14 lifts',
                 text='Check the status of slopes, lifts and snow every day on our website.', cta='Ski info', url=B + '/en/ski-info/'),
         s2=dict(name='4 – Vijest 3 (slika desno)', img=IMG['snow'], alt='Snowboarding on Jahorina', kicker='Day &amp; night', h='Ski from morning till night',
                 text='Day skiing from 9 am to 4 pm, night skiing from 6 to 9 pm. See ski pass prices for the 2026/27 season.', cta='Prices', url=B + '/en/cjenovnik-ski-karata-sezona-2026-27/'),
         banner=dict(h='Buy your ski pass online', text='Skip the line at the ticket office. See you on the slopes!', cta='Buy online', url=SHOP)),
 3: dict(SR_BASE, subject='[ŠABLON] Naslov newslettera',
         pre='[Kratak uvod koji se vidi u inboxu, do 90 znakova]',
         hero=dict(img=IMG['hero'], alt='Panorama Jahorine', kicker='[Oznaka – npr. akcija]', h=('[Glavna vijest –', 'naslov]'),
                   text='[2–3 rečenice o najvažnijoj vijesti: šta, kada, zašto je dobro za gosta.]', cta='[Dugme – npr. Kupi kartu online]', url=SHOP),
         s1=dict(name='3 – Vijest 2 (slika lijevo)', img=IMG['gondola'], alt='Gondola na Jahorini', kicker='[Oznaka]', h='[Naslov druge vijesti]',
                 text='[Kratak opis, 1–2 rečenice.]', cta='[Saznaj više]', url=B + '/'),
         s2=dict(name='4 – Vijest 3 (slika desno)', img=IMG['snow'], alt='Snowboard na Jahorini', kicker='[Oznaka]', h='[Naslov treće vijesti]',
                 text='[Kratak opis, 1–2 rečenice.]', cta='[Saznaj više]', url=B + '/'),
         banner=dict(h='Kupite ski kartu online', text='Preskočite red na kasi – karta je spremna za Vaš dolazak.', cta='Kupi kartu online', url=SHOP)),
}

if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'out')
    os.makedirs(out, exist_ok=True)
    for i, o in EMAILS.items():
        open(os.path.join(out, f'email-{i}.html'), 'w', encoding='utf-8').write(build(o))
    print('ok')
