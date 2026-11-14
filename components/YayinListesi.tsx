'use client';

import { useMemo, useState } from 'react';
import { bibtex } from '@/lib/bibtex';
import { METIN, yayinTuru, type Dil } from '@/lib/dil';
import { kimlikBaglantisi, kimlikEtiketi, kimlikleri } from '@/lib/kimlik';
import type { Yayin } from '@/lib/tipler';

/** Bu sayıdan az yayında arama ve tür süzgeci gösterilmez (iki kayıt için gereksiz yük). */
const ARAMA_ESIGI = 6;

function sade(s: string) {
  return s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFKD').replace(/[̀-ͯ]/g, '');
}

function indir(ad: string, metin: string) {
  const url = URL.createObjectURL(new Blob([metin], { type: 'application/x-bibtex;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = ad;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function YayinListesi({ yayinlar, dil = 'tr' }: { yayinlar: Yayin[]; dil?: Dil }) {
  const t = METIN[dil];
  const [arama, setArama] = useState('');
  const [tur, setTur] = useState('');
  const [acik, setAcik] = useState<string | null>(null);
  const [kopyalanan, setKopyalanan] = useState<string | null>(null);
  const [uzun, setUzun] = useState<Set<string>>(new Set());

  const turler = useMemo(() => {
    const say = new Map<string, number>();
    for (const y of yayinlar) say.set(y.tur, (say.get(y.tur) ?? 0) + 1);
    return [['', yayinlar.length] as const, ...[...say.entries()]];
  }, [yayinlar]);

  const gorunen = yayinlar.filter((y) => {
    if (tur && y.tur !== tur) return false;
    const q = sade(arama.trim());
    if (!q) return true;
    return sade([y.baslik, y.yazarlar, y.yer, y.yayinevi, y.yil, kimlikleri(y).map((k) => `${k.deger} ${kimlikEtiketi(k)}`).join(' '), y.tur, yayinTuru(y.tur, dil), y.ozet ?? ''].join(' ')).includes(q);
  });

  async function kopyala(y: Yayin) {
    try {
      await navigator.clipboard.writeText(bibtex(y));
      setKopyalanan(y.id);
      setTimeout(() => setKopyalanan((k) => (k === y.id ? null : k)), 1800);
    } catch {
      setAcik(y.id);
    }
  }

  const bibDugmesi = (
    <button
      type="button"
      className="bib-link"
      onClick={() => indir('kotman-yayinlar.bib', gorunen.map(bibtex).join('\n\n') + '\n')}
      disabled={gorunen.length === 0}
    >
      ↓ {t.bibIndir}
    </button>
  );

  return (
    <>
      {yayinlar.length >= ARAMA_ESIGI ? (
        <div className="kap yayin-arac" data-belir="">
          <label className="arama">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5 L21 21" />
            </svg>
            <input
              type="search"
              value={arama}
              onChange={(e) => setArama(e.target.value)}
              placeholder={t.aramaYeri}
              aria-label={t.aramaEtiket}
            />
          </label>
          <div className="filtre" role="group" aria-label={t.tureGoreSuz}>
            {turler.map(([ad, sayi]) => (
              <button
                key={ad || '*'}
                type="button"
                className={`filtre-cip${tur === ad ? ' secili' : ''}`}
                aria-pressed={tur === ad}
                onClick={() => setTur(ad)}
              >
                {ad ? yayinTuru(ad, dil) : t.tumu} <span>{sayi}</span>
              </button>
            ))}
            {bibDugmesi}
          </div>
        </div>
      ) : (
        <div className="kap yayin-arac yayin-arac-sade" data-belir="">
          <span className="soluk">
            {yayinlar.length} {dil === 'en' ? (yayinlar.length === 1 ? 'publication' : 'publications') : 'yayın'}
          </span>
          {bibDugmesi}
        </div>
      )}

      <section className="kap yayin-liste" aria-live="polite">
        {gorunen.length === 0 && <p className="soluk bos-sonuc">{t.aramaBos}</p>}
        {gorunen.map((y) => (
          <article key={y.id} id={y.id} className="yayin" data-belir="">
            <div className="yayin-sol">
              <span className="yayin-yil">{y.yil}</span>
              <span className="ust-etiket">{yayinTuru(y.tur, dil)}</span>
            </div>
            <div className="yayin-sag">
              <h2 className="yayin-baslik">{y.baslik}</h2>
              {y.yazarlar && <p>{y.yazarlar}</p>}
              <p className="soluk">{[y.yer, y.yayinevi].filter(Boolean).join(', ')}</p>
              {y.ozet && (
                <div className="yayin-ozet-kap">
                  <p className={`yayin-ozet${y.ozet.length > 420 && !uzun.has(y.id) ? ' kisa' : ''}`}>{y.ozet}</p>
                  {y.ozet.length > 420 && (
                    <button
                      type="button"
                      className="metin-dugme"
                      aria-expanded={uzun.has(y.id)}
                      onClick={() => setUzun((u) => { const n = new Set(u); if (n.has(y.id)) n.delete(y.id); else n.add(y.id); return n; })}
                    >
                      {uzun.has(y.id) ? t.daha_az : t.devami}
                    </button>
                  )}
                </div>
              )}
              <div className="satir-dugmeler">
                {kimlikleri(y).map((k, i) => {
                  const href = kimlikBaglantisi(k);
                  const sinif = `dugme dugme-kucuk${i === 0 && href ? ' dugme-ana' : ''} kimlik`;
                  return href ? (
                    <a key={i} className={sinif} href={href} target="_blank" rel="noopener noreferrer">{kimlikEtiketi(k)}</a>
                  ) : (
                    <span key={i} className={`${sinif} kimlik-duz`}>{kimlikEtiketi(k)}</span>
                  );
                })}
                {y.pdf && <a className="dugme dugme-kucuk" href={y.pdf} target="_blank" rel="noopener noreferrer">PDF</a>}
                <button
                  type="button"
                  className="dugme dugme-kucuk"
                  aria-expanded={acik === y.id}
                  onClick={() => setAcik((a) => (a === y.id ? null : y.id))}
                >
                  {t.atif}
                </button>
              </div>
              {acik === y.id && (
                <div className="bib-kutu">
                  <pre>{bibtex(y)}</pre>
                  <div className="bib-dugmeler">
                    <button type="button" onClick={() => kopyala(y)}>{kopyalanan === y.id ? t.kopyalandi : t.kopyala}</button>
                    <button type="button" onClick={() => indir(`${y.id}.bib`, bibtex(y) + '\n')}>{t.bibIndir}</button>
                  </div>
                </div>
              )}
            </div>
          </article>
        ))}
      </section>
    </>
  );
}
