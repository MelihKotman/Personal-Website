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
  /** Listenin üstündeki bölüm başlığı (devam eden / tamamlanan ayrımı varsa) */
  baslik?: string;
  /** Başlıkta görünen kayıt sayısı */
  sayi?: number;
  /** Bölüm çapası, örn. "devam-eden" */
  kimlik?: string;
}

export default function ProjeListesi({ projeler, githubUrl, github = {}, dil = 'tr', vakalar = {}, baslik, sayi, kimlik }: Props) {
  const t = METIN[dil];
  const Baslik = baslik ? 'h3' : 'h2';
  return (
    <section className={`kap proje-liste${baslik ? ' proje-liste-bolumlu' : ''}`} id={kimlik} aria-label={baslik}>
      {baslik && (
        <h2 className="proje-bolum-baslik" data-belir="">
          {baslik}
          {sayi !== undefined && <span className="proje-bolum-sayi">{String(sayi).padStart(2, '0')}</span>}
        </h2>
      )}
      {projeler.map((p) => {
        const kod = p.github || githubUrl;
        const canli = github[p.id];
        const devam = p.durum === 'devam';
        return (
          <article key={p.id} id={p.id} className={`proje-satir${devam ? ' proje-devam' : ''}`} data-belir="">
            <div>
              <span className="ust-etiket">{p.kategori}</span>
              <Baslik className="proje-baslik">{p.baslik}</Baslik>
              {devam && <span className="durum proje-durum"><i aria-hidden="true" />{t.devamEdiyor}</span>}
            </div>
            <div className="proje-govde">
              <p className="proje-aciklama">{p.ozet || p.aciklama}</p>
              {devam && p.asama && (
                <p className="proje-asama"><span>{t.suAnki}</span>{p.asama}</p>
              )}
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
