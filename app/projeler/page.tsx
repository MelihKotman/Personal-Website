import type { Metadata } from 'next';
import Gorsel from '@/components/Gorsel';
import Iletisim from '@/components/Iletisim';
import Ust from '@/components/Ust';
import { projeleriOku, siteOku } from '@/lib/icerik';

export const metadata: Metadata = { title: 'Projeler' };

export default function Projeler() {
  const site = siteOku();
  const projeler = projeleriOku();

  return (
    <main style={{ '--vurgu': '#5B8CFF' } as React.CSSProperties}>
      <Ust aktif="/projeler" kisaltma={site.kisaltma} />
      <section className="kap sayfa-bas">
        <h1 className="sayfa-baslik">
          <span className="satir"><span className="yukari">Projeler<span className="vurgu-nokta">.</span></span></span>
        </h1>
        <p className="soluk belir sayfa-giris" style={{ animationDelay: '.5s' }}>
          Enerji tahmininden hava aracı tanımaya, FPGA&apos;dan öğrenme repolarına kadar üzerinde çalıştığım işler.
        </p>
      </section>

      <section className="kap proje-izgara">
        {projeler.map((p, i) => (
          <article key={p.id} id={p.id} className="proje">
            <Gorsel gorsel={p.gorsel} tip={p.gorselTipi} />
            <div className="proje-metin">
              <span className="ust-etiket">{String(i + 1).padStart(2, '0')} · {p.kategori}</span>
              <h2 className="proje-baslik">{p.baslik}</h2>
              <p className="soluk">{p.aciklama || p.ozet}</p>
              {p.teknolojiler.length > 0 && <p className="teknoloji">{p.teknolojiler.join(' · ')}</p>}
              <div className="satir-dugmeler">
                {p.github && <a className="dugme dugme-kucuk" href={p.github} target="_blank" rel="noopener noreferrer">GitHub&apos;da gör</a>}
                {p.demo && <a className="dugme dugme-kucuk" href={p.demo} target="_blank" rel="noopener noreferrer">Canlı demo</a>}
              </div>
            </div>
          </article>
        ))}
      </section>

      <Iletisim baglantilar={site.baglantilar} />
    </main>
  );
}
