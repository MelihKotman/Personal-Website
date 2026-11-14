'use client';

import Link from 'next/link';
import { METIN, YOLLAR, type Dil } from '@/lib/dil';
import { onceMetni, type RepoBilgisi } from '@/lib/github';
import type { Proje } from '@/lib/tipler';

interface Props {
  projeler: Proje[];
  githubUrl: string;
  github?: Record<string, RepoBilgisi | null>;
  dil?: Dil;
  /** Vaka çalışması sayfası olan (ve bu ortamda görünür) projeler */
  vakalar?: Record<string, boolean>;
}

export default function ProjeListesi({ projeler, githubUrl, github = {}, dil = 'tr', vakalar = {} }: Props) {
  const t = METIN[dil];
  return (
    <section className="kap proje-liste">
      {projeler.map((p) => {
        const kod = p.github || githubUrl;
        const canli = github[p.id];
        return (
          <article key={p.id} id={p.id} className="proje-satir" data-belir="">
            <div>
              <span className="ust-etiket">{p.kategori}</span>
              <h2 className="proje-baslik">{p.baslik}</h2>
            </div>
            <div className="proje-govde">
              <p className="proje-aciklama">{p.ozet || p.aciklama}</p>
              {p.teknolojiler.length > 0 && (
                <ul className="cipler" aria-label={t.teknolojiler}>
                  {p.teknolojiler.slice(0, 6).map((x) => <li key={x}>{x}</li>)}
                </ul>
              )}
              <div className="proje-baglantilar">
                {vakalar[p.id] && <Link className="vurgulu" href={`${YOLLAR[dil].projeler}/${p.id}`}>{t.vakaCalismasi} →</Link>}
                <a href={kod} target="_blank" rel="noopener noreferrer">{p.github ? t.koduGor : t.githubProfilim}</a>
                {p.demo && <a href={p.demo} target="_blank" rel="noopener noreferrer">{t.canliDemo}</a>}
              </div>
              {canli && (
                <ul className="proje-meta" aria-label="GitHub">
                  {canli.dil && <li>{canli.dil}</li>}
                  <li>★ {canli.yildiz}</li>
                  <li>{t.guncellendi} {onceMetni(canli.guncelleme, dil)}</li>
                </ul>
              )}
            </div>
          </article>
        );
      })}
    </section>
  );
}
