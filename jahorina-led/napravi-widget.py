#!/usr/bin/env python3
"""Pravi red za Elementor HTML widget na LED stranici: panel Ski info sa jsDelivr-a, zaključan na commit + SRI.

Redoslijed: izmijeni ski-info-led.js → commit + push → python3 napravi-widget.py → commit + push
→ korisniku daj novi sadržaj elementor-html-widget.html.
Logo se učitava iz istog commita (slike/ pored skripte). Obavještenje se upisuje u data-poruka u samom redu.
"""
import base64, hashlib, pathlib, subprocess

HERE = pathlib.Path(__file__).resolve().parent
REL = 'jahorina-led/ski-info-led.js'

def git(*a):
    return subprocess.run(['git', *a], cwd=HERE, check=True, capture_output=True).stdout

if git('status', '--porcelain', '--', 'ski-info-led.js', 'slike').strip():
    raise SystemExit('ski-info-led.js ili slike/ imaju nesačuvane izmjene — prvo commit + push, pa ponovo.')
commit = git('log', '-1', '--format=%h', '--', 'ski-info-led.js', 'slike').decode().strip()
body = git('show', f'{commit}:{REL}')
sri = 'sha384-' + base64.b64encode(hashlib.sha384(body).digest()).decode()
url = f'https://cdn.jsdelivr.net/gh/NjegosAnalyst/Webpage@{commit}/{REL}'

line = ('<div id="jl-led" data-poruka=""></div>'
        f'<script src="{url}" integrity="{sri}" crossorigin="anonymous" defer></script>\n')
(HERE / 'elementor-html-widget.html').write_text(line, encoding='utf-8')
print(line)
