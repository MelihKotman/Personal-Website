import type { Metadata } from 'next';
import Iletisim from '@/components/Iletisim';
import Ikon from '@/components/Ikon';
import Ust from '@/components/Ust';
import { siteOku, yayinlariOku } from '@/lib/icerik';
import { doiBaglantisi, doiMetni } from '@/lib/tipler';

export const metadata: Metadata = { title: 'Yayınlar' };

export default function Yayinlar() {
  const site = siteOku();
  const yayinlar = yayinlariOku();

  return (
    <main style={{ '--vurgu': '#FFD43B' } as React.CSSProperties}>
      <Ust aktif="/yayinlar" kisaltma={site.kisaltma} />
      <section className="kap sayfa-bas">
        <h1 className="sayfa-baslik">
          <span className="satir"><span className="yukari">Yayınlar<span className="vurgu-nokta">.</span></span></span>
        </h1>
      </section>

      <section className="kap yayin-liste">
        {yayinlar.map((y, i) => (
          <article key={y.id} id={y.id} className="yayin belir" style={{ animationDelay: `${0.3 + i * 0.1}s` }}>
            <div className="yayin-sol">
              <span className="yayin-yil">{y.yil}</span>
              <span className="ust-etiket">{y.tur}</span>
            </div>
            <div className="yayin-sag">
              <h2 className="yayin-baslik">{y.baslik}</h2>
              {y.yazarlar && <p>{y.yazarlar}</p>}
              <p className="soluk">{[y.yer, y.yayinevi].filter(Boolean).join(', ')}</p>
              <div className="satir-dugmeler">
                {y.doi && (
                  <a className="dugme dugme-ana dugme-kucuk" href={doiBaglantisi(y.doi)} target="_blank" rel="noopener noreferrer">
                    doi:{doiMetni(y.doi)}
                  </a>
                )}
                {y.pdf && <a className="dugme dugme-kucuk" href={y.pdf} target="_blank" rel="noopener noreferrer">PDF</a>}
              </div>
            </div>
          </article>
        ))}
      </section>

      {site.akademikProfiller.length > 0 && (
        <section className="koyu-bolum">
          <div className="kap koyu-bolum-ic">
            <h2 className="kucuk-baslik soluk-koyu">Akademik profiller</h2>
            <div className="profil-izgara">
              {site.akademikProfiller.map((p) => (
                <a key={p.ad} className="profil-kutu" href={p.url} target="_blank" rel="noopener noreferrer">
                  <Ikon tip="akademik" />
                  <span className="profil-ad">{p.ad}</span>
                  {p.aciklama && <span className="soluk-koyu">{p.aciklama}</span>}
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      <Iletisim baglantilar={site.baglantilar} />
    </main>
  );
}
