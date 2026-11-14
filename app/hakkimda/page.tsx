import type { Metadata } from 'next';
import Iletisim from '@/components/Iletisim';
import Ust from '@/components/Ust';
import { siteOku } from '@/lib/icerik';

export const metadata: Metadata = { title: 'Hakkımda' };

export default function Hakkimda() {
  const site = siteOku();
  const [ilk, ...digerleri] = site.hakkimda;

  return (
    <main style={{ '--vurgu': '#6BE36B' } as React.CSSProperties}>
      <Ust aktif="/hakkimda" kisaltma={site.kisaltma} />

      <section className="kap hakkimda-bas">
        <div className="portre">
          {site.portre ? <img src={site.portre} alt={site.ad} /> : <span>Portre fotoğrafı</span>}
        </div>
        <div className="hakkimda-metin">
          <h1 className="sayfa-baslik">
            <span className="satir"><span className="yukari">Hakkımda<span className="vurgu-nokta">.</span></span></span>
          </h1>
          {ilk && <p className="buyuk-paragraf belir" style={{ animationDelay: '.6s' }}>{ilk}</p>}
          {digerleri.map((p, i) => (
            <p key={i} className="soluk belir" style={{ animationDelay: `${0.75 + i * 0.1}s` }}>{p}</p>
          ))}
          {site.ozgecmis && (
            <a className="dugme dugme-ana belir" href={site.ozgecmis} target="_blank" rel="noopener noreferrer" style={{ animationDelay: '.9s', alignSelf: 'flex-start' }}>
              Özgeçmişi indir (PDF)
            </a>
          )}
        </div>
      </section>

      <section className="kap bilgi-izgara">
        <div className="bilgi">
          <h2 className="kucuk-baslik">Eğitim</h2>
          <p className="bilgi-buyuk">{site.egitim.bolum}</p>
          <p className="soluk">{site.egitim.okul}<br />{site.egitim.donem}</p>
        </div>
        <div className="bilgi">
          <h2 className="kucuk-baslik">İlgi alanları</h2>
          <ul className="bilgi-liste">{site.ilgiAlanlari.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
        <div className="bilgi">
          <h2 className="kucuk-baslik">Uygulama alanları</h2>
          <ul className="bilgi-liste">{site.uygulamaAlanlari.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
      </section>

      {site.araclar.length > 0 && (
        <section className="koyu-bolum">
          <div className="kap koyu-bolum-ic">
            <h2 className="orta-baslik">Araçlar</h2>
            <div className="arac-izgara">
              {site.araclar.map((a) => (
                <div key={a.baslik} className="arac">
                  <h3 className="kucuk-baslik vurgu-yazi">{a.baslik}</h3>
                  <p>{a.icerik}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <Iletisim baglantilar={site.baglantilar} />
    </main>
  );
}
