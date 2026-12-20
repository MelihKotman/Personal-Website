#!/usr/bin/env python3
"""content/cv.json'dan Türkçe ve İngilizce CV PDF'leri üretir.

CV'nin güncel kaynağı sitedeki content/cv.json'dır. cv.json değişince bunu çalıştır:

    python3 tools/cv_pdf.py

Çıktılar public/uploads/ altına yazılır (cv-tr.pdf, cv-en.pdf); site.json'daki
"ozgecmis" bağlantıları bu dosyaları gösterir. PDF'e çevirmek için Google Chrome
(ya da Chromium) kullanılır; yolu CHROME ortam değişkeniyle verilebilir.
"""
import html
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
CV = KOK / 'content' / 'cv.json'
SITE = KOK / 'content' / 'site.json'
CIKTI = KOK / 'public' / 'uploads'

e = lambda s: html.escape(s or '')

CSS = """
@page { size: A4; margin: 12mm 14mm 12mm 14mm; }
* { box-sizing: border-box; }
body { font-family: "Helvetica Neue", Helvetica, "Liberation Sans", Arial, sans-serif;
       font-size: 9.6pt; line-height: 1.28; color: #000; margin: 0; }
a { color: #1a4fd6; text-decoration: none; }
header { text-align: center; margin-bottom: 6pt; }
h1 { font-size: 22pt; margin: 0; letter-spacing: .5pt; font-weight: 800; }
.unvan { font-style: italic; font-size: 11.5pt; margin: 1pt 0 3pt; }
.ilt { margin: 0; }
.ilt span.ayr { margin: 0 4pt; }
h2 { font-size: 11.5pt; margin: 8pt 0 3pt; padding-bottom: 1pt; border-bottom: .8pt solid #000;
     text-transform: uppercase; letter-spacing: .3pt; }
.satir { display: flex; justify-content: space-between; gap: 10pt; }
.satir .tarih { font-weight: 700; white-space: nowrap; }
.kayit { margin: 0 0 3pt; break-inside: avoid; }
.alt { font-style: italic; margin: 0; }
ul { margin: 1pt 0 0; padding-left: 13pt; }
li { margin: 0 0 1pt; }
p { margin: 0; }
.yayin li { margin-bottom: 3pt; }
"""


def ilt_satiri(k):
    kisa = lambda u: u.replace('https://', '').replace('http://', '').replace('www.', '').rstrip('/')
    return (f'<p class="ilt">{e(k["konum"])}<span class="ayr">•</span>'
            f'<a href="mailto:{e(k["eposta"])}">{e(k["eposta"])}</a></p>'
            f'<p class="ilt"><a href="{e(k["github"])}">{e(kisa(k["github"]))}</a><span class="ayr">•</span>'
            f'<a href="{e(k["linkedin"])}">{e(kisa(k["linkedin"]))}</a></p>')


def yazarlar(metin, ben):
    return ', '.join(f'<b>{e(a)}</b>' if a == ben else e(a) for a in metin.split(', '))


def sayfa(cv, dil, ad):
    c, k, b = cv[dil], cv['iletisim'], cv[dil]['bolumler']
    p = [f'<!DOCTYPE html><html lang="{dil}"><head><meta charset="utf-8"><title>{e(ad)} CV</title>'
         f'<style>{CSS}</style></head><body>',
         f'<header><h1>{e(ad.replace("i", "İ").upper())}</h1>'
         f'<p class="unvan">{e(c["unvan"])}</p>{ilt_satiri(k)}</header>',
         f'<h2>{e(b["ozet"])}</h2><p>{e(c["ozet"])}</p>',
         f'<h2>{e(b["egitim"])}</h2>']
    for x in c['egitim']:
        p.append(f'<div class="kayit"><div class="satir"><span><b>{e(x["kurum"])}</b></span>'
                 f'<span class="tarih">{e(x["donem"])}</span></div><p class="alt">{e(x["aciklama"])}</p></div>')
    p.append(f'<h2>{e(b["deneyim"])}</h2>')
    for x in c['deneyim']:
        p.append(f'<div class="kayit"><div class="satir"><span><b>{e(x["baslik"])}</b> | <i>{e(x["kurum"])}</i></span>'
                 f'<span class="tarih">{e(x["donem"])}</span></div><ul>'
                 + ''.join(f'<li>{e(m)}</li>' for m in x['maddeler']) + '</ul></div>')
    p.append(f'<h2>{e(b["proje"])}</h2>')
    for x in c['proje']:
        p.append(f'<div class="kayit"><p><b>{e(x["ad"])}</b> | <i>{e(x["teknolojiler"])}</i></p><ul>'
                 + ''.join(f'<li>{e(m)}</li>' for m in x['maddeler']) + '</ul></div>')
    p.append(f'<h2>{e(b["yayin"])}</h2><ul class="yayin">')
    for x in c['yayin']:
        kim = x.get('kimlik') or {}
        deger = e(kim.get('deger', ''))
        if kim.get('url'):
            deger = f'<a href="{e(kim["url"])}">{deger}</a>'
        kimlik = f' {e(kim.get("etiket", ""))}: {deger}' if kim.get('deger') else ''
        p.append(f'<li>{yazarlar(x["yazarlar"], ad)}, “<i>{e(x["baslik"])}</i>”, {e(x["yer"])}.{kimlik} '
                 f'<b>({e(x["tur"])})</b></li>')
    p.append('</ul>')
    for anahtar in ('yetkinlik', 'diger'):
        p.append(f'<h2>{e(b[anahtar])}</h2><ul>'
                 + ''.join(f'<li><b>{e(x["ad"])}:</b> {e(x["deger"])}</li>' for x in c[anahtar]) + '</ul>')
    p.append('</body></html>')
    return ''.join(p)


def chrome_bul():
    adaylar = [os.environ.get('CHROME'),
               '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
               '/Applications/Chromium.app/Contents/MacOS/Chromium',
               shutil.which('google-chrome'), shutil.which('chromium'), shutil.which('chromium-browser')]
    for a in adaylar:
        if a and Path(a).exists():
            return a
    sys.exit('Chrome bulunamadı; CHROME=/yol/chrome ile belirt.')


def main():
    cv = json.loads(CV.read_text(encoding='utf-8'))
    ad = json.loads(SITE.read_text(encoding='utf-8'))['ad']
    chrome = chrome_bul()
    CIKTI.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as tmp:
        for dil in ('tr', 'en'):
            h = Path(tmp) / f'cv-{dil}.html'
            h.write_text(sayfa(cv, dil, ad), encoding='utf-8')
            pdf = CIKTI / f'cv-{dil}.pdf'
            subprocess.run([chrome, '--headless=new', '--disable-gpu', '--no-sandbox',
                            '--no-pdf-header-footer', f'--print-to-pdf={pdf}', h.as_uri()],
                           check=True, capture_output=True)
            print('yazıldı:', pdf.relative_to(KOK))


if __name__ == '__main__':
    main()
