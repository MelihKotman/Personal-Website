import Link from 'next/link';
import Hero from '@/components/Hero';
import { OkIkonu } from '@/components/Ikon';
import Iletisim from '@/components/Iletisim';
import KisiVerisi from '@/components/KisiVerisi';
import Terminal from '@/components/Terminal';
import Ust from '@/components/Ust';
import { METIN, YOLLAR, yayinTuru, yerellestir, type Dil } from '@/lib/dil';
import { projeleriOku, siteOku, yayinlariOku } from '@/lib/icerik';
import { sahneVerisi } from '@/lib/sahneler';
import { kimlikEtiketi, kimlikleri } from '@/lib/kimlik';

export default function AnaSayfa({ dil }: { dil: Dil }) {
  const t = METIN[dil];
  const y = YOLLAR[dil];
  const site = yerellestir(siteOku(), dil);
  const tumProjeler = projeleriOku().map((p) => yerellestir(p, dil));
  const tumYayinlar = yayinlariOku().map((y) => yerellestir(y, dil));
  const devamEdenler = tumProjeler.filter((p) => p.durum === 'devam');
  // Devam edenler kendi bölümünde göründüğü için öne çıkanlarda tekrar edilmez
  const projeler = tumProjeler.filter((p) => p.anaSayfada && p.durum !== 'devam');
  const yayinlar = tumYayinlar.filter((x) => x.anaSayfada);
  const hucreler = sahneVerisi().hucreler.slice(0, 22 * 3);

  return (
    <main>
      <KisiVerisi
        ad={site.ad}
        unvan={site.unvan}
        okul={site.kurum}
        kisaca={site.kisaca}
        portre={site.portre}
        baglantilar={[...site.baglantilar, ...site.akademikProfiller]}
        dil={dil}
      />
      <Ust aktif="ana" dil={dil} kisaltma={site.kisaltma} koyu bosluk={false} durum={site.durum} ozgecmis={site.ozgecmis} />
      <Hero ad={site.ad} dil={dil} />

      <section className="kap bolum kisaca" data-belir="">
        <div className="kisaca-sol">
          <h2 className="kucuk-baslik">{t.kisaca}</h2>
          <p className="soluk">{t.kisacaIpucu}</p>
          <Link href={y.hakkimda} className="metin-baglanti">{t.hakkimdaFazla}</Link>
        </div>
        <div className="kisaca-ic">
          <Terminal
            dil={dil}
            kisaca={site.kisaca}
            projeler={tumProjeler.map(({ id, baslik }) => ({ id, baslik }))}
            yayinlar={tumYayinlar.map(({ id, baslik, yil }) => ({ id, baslik, yil }))}
            github={site.github.url}
            kaggle={site.kaggle.url}
            eposta={site.baglantilar.find((b) => b.ikon === 'eposta' && b.url.replace(/^mailto:/, ''))?.url ?? ''}
          />
        </div>
      </section>

      <section className="kap profiller" aria-label={t.profiller}>
        <a data-belir="" className="blok blok-koyu" href={site.github.url} target="_blank" rel="noopener noreferrer">
          <span className="blok-ust">
            <span className="ust-etiket">{t.kod}</span>
            <OkIkonu />
          </span>
          <span className="katki" aria-hidden="true">
            {hucreler.map((o, i) => (
              <span key={i} style={{ opacity: o, '--i': (i % 22) + Math.floor(i / 22) } as React.CSSProperties} />
            ))}
          </span>
          <span className="blok-alt">
            <span className="blok-ad">GitHub</span>
            <span>{t.githubAciklama}{site.github.kullanici ? ` — @${site.github.kullanici}` : ''}</span>
          </span>
        </a>
        <a data-belir="" className="blok blok-acik" href={site.kaggle.url} target="_blank" rel="noopener noreferrer">
          <span className="blok-ust">
            <span className="ust-etiket">{t.veri}</span>
            <OkIkonu />
          </span>
          <svg viewBox="0 0 440 136" aria-hidden="true" style={{ display: 'block', width: '100%', height: 'auto' }}>
            <g fill="#0B0B0C">
              {[[0, 96], [50, 80], [100, 88], [150, 60], [200, 68], [250, 40], [300, 48], [350, 20]].map(([x, yy]) => (
                <rect key={x} className="kaggle-cubuk" x={x} y={yy} width="40" height={136 - yy} style={{ '--i': x / 50 } as React.CSSProperties} />
              ))}
            </g>
            <rect className="vurgu-dolgu kaggle-cubuk" style={{ '--i': 8 } as React.CSSProperties} x="400" y="0" width="40" height="136" />
            <polyline className="vurgu-cizgi kaggle-egri" pathLength={1} fill="none" strokeWidth="3" points="20,84 70,68 120,76 170,48 220,56 270,28 320,36 370,10" />
          </svg>
          <span className="blok-alt">
            <span className="blok-ad">Kaggle</span>
            <span>{t.kaggleAciklama}{site.kaggle.kullanici ? ` — @${site.kaggle.kullanici}` : ''}</span>
          </span>
        </a>
      </section>

      {devamEdenler.length > 0 && (
        <section className="kap bolum-alt">
          <div className="bolum-ust" data-belir="">
            <h2 className="orta-baslik">{t.suAn}</h2>
            <Link href={`${y.projeler}#devam-eden`} className="metin-baglanti">{t.devamEden}</Link>
          </div>
          <div className="ozet-liste">
            {devamEdenler.map((p) => (
              <Link key={p.id} href={`${y.projeler}#${p.id}`} className="ozet-satir ozet-satir-devam" data-belir="">
                <span className="ozet-sol">
                  <span className="ust-etiket"><span className="durum-nokta" aria-hidden="true" />{p.kategori || t.devamEdiyor}</span>
                  <span className="ozet-baslik">{p.baslik}</span>
                </span>
                <span className="ozet-sag">
                  {p.asama ? <><strong>{t.suAnki}:</strong> {p.asama}</> : p.ozet}
                </span>
                <span className="ozet-ok" aria-hidden="true"><OkIkonu /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {projeler.length > 0 && (
        <section className="kap bolum-alt">
          <div className="bolum-ust" data-belir="">
            <h2 className="orta-baslik">{t.oneCikan}</h2>
            <Link href={y.projeler} className="metin-baglanti">{t.tumProjeler}</Link>
          </div>
          <div className="ozet-liste">
            {projeler.map((p) => (
              <Link key={p.id} href={`${y.projeler}#${p.id}`} className="ozet-satir" data-belir="">
                <span className="ozet-sol">
                  <span className="ust-etiket">{p.kategori}</span>
                  <span className="ozet-baslik">{p.baslik}</span>
                </span>
                <span className="ozet-sag">{p.ozet}</span>
                <span className="ozet-ok" aria-hidden="true"><OkIkonu /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {yayinlar.length > 0 && (
        <section className="kap bolum-alt">
          <div className="bolum-ust" data-belir="">
            <h2 className="orta-baslik">{t.yayinlar}</h2>
            <Link href={y.yayinlar} className="metin-baglanti">{t.tumYayinlar}</Link>
          </div>
          <div className="ozet-liste">
            {yayinlar.map((x) => (
              <Link key={x.id} href={`${y.yayinlar}#${x.id}`} className="ozet-satir ozet-satir-yayin" data-belir="">
                <span className="ust-etiket">{[yayinTuru(x.tur, dil), x.yil].filter(Boolean).join(' · ')}</span>
                <span className="ozet-sol">
                  <span className="ozet-baslik ozet-baslik-kucuk">{x.baslik}</span>
                  <span className="ozet-sag">
                    {[x.yer, x.yayinevi, kimlikleri(x)[0] ? kimlikEtiketi(kimlikleri(x)[0]) : ''].filter(Boolean).join(' · ')}
                  </span>
                </span>
                <span className="ozet-ok" aria-hidden="true"><OkIkonu /></span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <Iletisim baglantilar={site.baglantilar} dil={dil} />
    </main>
  );
}
