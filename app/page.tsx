import Link from 'next/link';
import Hero from '@/components/Hero';
import Iletisim from '@/components/Iletisim';
import Kart from '@/components/Kart';
import { OkIkonu } from '@/components/Ikon';
import { projeleriOku, siteOku, yayinlariOku } from '@/lib/icerik';
import { sahneVerisi } from '@/lib/sahneler';
import { doiMetni } from '@/lib/tipler';

export default function AnaSayfa() {
  const site = siteOku();
  const projeler = projeleriOku().filter((p) => p.anaSayfada);
  const yayinlar = yayinlariOku().filter((y) => y.anaSayfada);
  const hucreler = sahneVerisi().hucreler;

  return (
    <main>
      <Hero ad={site.ad} kisaltma={site.kisaltma} />

      <section className="kap bolum kisaca">
        <h2 className="kucuk-baslik">Kısaca</h2>
        <div className="kisaca-ic">
          <p className="buyuk-paragraf">{site.kisaca}</p>
          <Link href="/hakkimda" className="metin-baglanti">Hakkımda daha fazlası</Link>
        </div>
      </section>

      <section className="kap profiller" aria-label="Profiller">
        <a className="blok blok-koyu" href={site.github.url} target="_blank" rel="noopener noreferrer">
          <span className="blok-ust">
            <span className="ust-etiket">Kod</span>
            <OkIkonu />
          </span>
          <span className="katki" aria-hidden="true">
            {hucreler.map((o, i) => <span key={i} style={{ opacity: o }} />)}
          </span>
          <span className="blok-alt">
            <span className="blok-ad">GitHub</span>
            <span>Projelerimin kaynak kodu ve öğrenme repolarım{site.github.kullanici ? ` — @${site.github.kullanici}` : ''}</span>
          </span>
        </a>
        <a className="blok blok-acik" href={site.kaggle.url} target="_blank" rel="noopener noreferrer">
          <span className="blok-ust">
            <span className="ust-etiket">Veri</span>
            <OkIkonu />
          </span>
          <svg viewBox="0 0 440 136" aria-hidden="true" style={{ display: 'block', width: '100%', height: 'auto' }}>
            <g fill="#0B0B0C">
              {[[0, 96], [50, 80], [100, 88], [150, 60], [200, 68], [250, 40], [300, 48], [350, 20]].map(([x, y]) => (
                <rect key={x} x={x} y={y} width="40" height={136 - y} />
              ))}
            </g>
            <rect className="vurgu-dolgu" x="400" y="0" width="40" height="136" />
            <polyline className="vurgu-cizgi" fill="none" strokeWidth="3" points="20,84 70,68 120,76 170,48 220,56 270,28 320,36 370,10" />
          </svg>
          <span className="blok-alt">
            <span className="blok-ad">Kaggle</span>
            <span>Not defterlerim ve veri çalışmalarım{site.kaggle.kullanici ? ` — @${site.kaggle.kullanici}` : ''}</span>
          </span>
        </a>
      </section>

      {projeler.length > 0 && (
        <section className="kap bolum-alt">
          <div className="bolum-ust">
            <h2 className="orta-baslik">Öne çıkan işler</h2>
            <Link href="/projeler" className="metin-baglanti">Tüm projeler</Link>
          </div>
          <div className="kart-izgara">
            {projeler.map((p) => (
              <Kart key={p.id} href={`/projeler#${p.id}`} ust={p.kategori} baslik={p.baslik} alt={p.ozet} gorsel={p.gorsel} tip={p.gorselTipi} />
            ))}
          </div>
        </section>
      )}

      {yayinlar.length > 0 && (
        <section className="kap bolum-alt">
          <div className="bolum-ust">
            <h2 className="orta-baslik">Yayınlar</h2>
            <Link href="/yayinlar" className="metin-baglanti">Tüm yayınlar</Link>
          </div>
          <div className="kart-izgara">
            {yayinlar.map((y) => (
              <Kart
                key={y.id}
                href={`/yayinlar#${y.id}`}
                ust={[y.tur, y.yil].filter(Boolean).join(' · ')}
                baslik={y.baslik}
                alt={[y.yer, y.yayinevi, y.doi ? `doi:${doiMetni(y.doi)}` : ''].filter(Boolean).join(' · ')}
                gorsel={y.gorsel}
                tip={y.gorselTipi}
              />
            ))}
          </div>
        </section>
      )}

      <Iletisim baglantilar={site.baglantilar} />
    </main>
  );
}
