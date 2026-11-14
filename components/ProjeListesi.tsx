'use client';

import { useMemo, useState } from 'react';
import { METIN, type Dil } from '@/lib/dil';
import { onceMetni, type RepoBilgisi } from '@/lib/github';
import type { Proje } from '@/lib/tipler';
import Gorsel, { type GorselBoyutu } from './Gorsel';
import { OkIkonu } from './Ikon';

interface Props {
  projeler: Proje[];
  githubUrl: string;
  github?: Record<string, RepoBilgisi | null>;
  boyutlar?: Record<string, GorselBoyutu | null>;
  dil?: Dil;
}

export default function ProjeListesi({ projeler, githubUrl, github = {}, boyutlar = {}, dil = 'tr' }: Props) {
  const t = METIN[dil];
  const [secili, setSecili] = useState('');

  const kategoriler = useMemo(() => {
    const say = new Map<string, number>();
    for (const p of projeler) say.set(p.kategori, (say.get(p.kategori) ?? 0) + 1);
    return [...say.entries()];
  }, [projeler]);

  const gorunen = secili ? projeler.filter((p) => p.kategori === secili) : projeler;

  return (
    <>
      <div className="filtre kap" role="group" aria-label={t.kategoriSuz}>
        {[['', projeler.length] as const, ...kategoriler].map(([ad, sayi]) => (
          <button
            key={ad || '*'}
            type="button"
            className={`filtre-cip${secili === ad ? ' secili' : ''}`}
            aria-pressed={secili === ad}
            onClick={() => setSecili(ad)}
          >
            {ad || t.tumu} <span>{sayi}</span>
          </button>
        ))}
      </div>

      <section className="kap proje-liste">
        {gorunen.map((p) => {
          const sira = projeler.indexOf(p) + 1;
          const kod = p.github || githubUrl;
          const canli = github[p.id];
          return (
            <article key={p.id} id={p.id} className="proje-satir" data-belir="">
              <span className="proje-no" aria-hidden="true">{String(sira).padStart(2, '0')}</span>
              <div className="proje-govde">
                <span className="ust-etiket">{p.kategori}</span>
                <h2 className="proje-baslik">{p.baslik}</h2>
                {canli && (
                  <ul className="canli" aria-label="GitHub">
                    <li title={t.yildiz}><svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2l3 6.9 7.5.7-5.7 5 1.7 7.4L12 18.3 5.5 22l1.7-7.4-5.7-5 7.5-.7z" /></svg>{canli.yildiz}</li>
                    {canli.dil && <li><i className="canli-nokta" aria-hidden="true" />{canli.dil}</li>}
                    <li>{t.guncellendi} {onceMetni(canli.guncelleme, dil)}</li>
                  </ul>
                )}
                <p className="proje-aciklama">{p.aciklama || p.ozet}</p>
                {p.teknolojiler.length > 0 && (
                  <ul className="cipler" aria-label={t.teknolojiler}>
                    {p.teknolojiler.map((x) => <li key={x}>{x}</li>)}
                  </ul>
                )}
                <div className="satir-dugmeler">
                  <a className="dugme dugme-kucuk dugme-vurgu" href={kod} target="_blank" rel="noopener noreferrer">
                    {p.github ? t.koduGor : t.githubProfilim}
                  </a>
                  {p.demo && (
                    <a className="dugme dugme-kucuk dugme-cizgi" href={p.demo} target="_blank" rel="noopener noreferrer">{t.canliDemo}</a>
                  )}
                </div>
              </div>
              <a className="proje-gorsel" href={kod} target="_blank" rel="noopener noreferrer" aria-label={`${p.baslik} — GitHub`}>
                <Gorsel gorsel={p.gorsel} tip={p.gorselTipi} boyut={boyutlar[p.id]} mod="dogal" alt={p.baslik} />
                <span className="proje-gorsel-ok"><OkIkonu /></span>
              </a>
            </article>
          );
        })}
      </section>
    </>
  );
}
