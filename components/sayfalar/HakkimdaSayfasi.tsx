import Image from 'next/image';
import Iletisim from '@/components/Iletisim';
import RenkDongusu from '@/components/RenkDongusu';
import Ust from '@/components/Ust';
import Link from 'next/link';
import { METIN, SAYFA_ADLARI, YOLLAR, yerellestir, type Dil } from '@/lib/dil';
import { siteOku } from '@/lib/icerik';
import { OLAY_TURLERI } from '@/lib/tipler';
import { aralikParcalari, olaylariSirala, sureYaz } from '@/lib/zaman';

export default function HakkimdaSayfasi({ dil }: { dil: Dil }) {
  const t = METIN[dil];
  const site = yerellestir(siteOku(), dil);
  const [ilk, ...digerleri] = site.hakkimda;
  const olaylar = olaylariSirala((site.zamanCizelgesi ?? []).map((o) => yerellestir(o, dil)).filter((o) => o.baslik.trim() && o.tur !== 'yayin'));
  const turAdi = (tur: string) => OLAY_TURLERI.find((x) => x.deger === tur)?.[dil] ?? tur;

  return (
    <main>
      <RenkDongusu />
      <Ust aktif="hakkimda" dil={dil} kisaltma={site.kisaltma} durum={site.durum} ozgecmis={site.ozgecmis} />

      <section className="kap hakkimda-bas">
        <div className="portre">
          {site.portre ? (
            <Image src={site.portre} alt={site.ad} fill sizes="(max-width: 760px) 100vw, 480px" quality={90} preload unoptimized={/\.svg($|\?)/i.test(site.portre)} style={{ objectFit: 'cover' }} />
          ) : <span>{t.portreYok}</span>}
        </div>
        <div className="hakkimda-metin">
          <h1 className="sayfa-baslik">
            <span className="satir"><span className="yukari">{SAYFA_ADLARI[dil].hakkimda}<span className="vurgu-nokta">.</span></span></span>
          </h1>
          {ilk && <p className="buyuk-paragraf belir" style={{ animationDelay: '.6s' }}>{ilk}</p>}
          {digerleri.map((p, i) => (
            <p key={i} className="soluk belir" style={{ animationDelay: `${0.75 + i * 0.1}s` }}>{p}</p>
          ))}
          <div className="satir-dugmeler belir" style={{ animationDelay: '.9s' }}>
            {site.ozgecmis && (
              <a className="dugme dugme-kucuk dugme-ana" href={site.ozgecmis} target="_blank" rel="noopener noreferrer">{t.ozgecmisIndir}</a>
            )}
            <Link className="dugme dugme-kucuk" href={YOLLAR[dil].cv}>{t.cvSayfasi} →</Link>
          </div>
        </div>
      </section>

      <section className="kap bilgi-izgara">
        <div className="bilgi" data-belir="">
          <h2 className="kucuk-baslik">{t.egitim}</h2>
          <p className="bilgi-buyuk">{site.egitim.bolum}</p>
          <p className="soluk">{site.egitim.okul}<br />{site.egitim.donem}</p>
        </div>
        <div className="bilgi" data-belir="">
          <h2 className="kucuk-baslik">{t.ilgiAlanlari}</h2>
          <ul className="bilgi-liste">{site.ilgiAlanlari.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
        <div className="bilgi" data-belir="">
          <h2 className="kucuk-baslik">{t.uygulamaAlanlari}</h2>
          <ul className="bilgi-liste">{site.uygulamaAlanlari.map((a) => <li key={a}>{a}</li>)}</ul>
        </div>
      </section>

      {olaylar.length > 0 && (
        <section className="kap zaman-bolum">
          <div className="bolum-ust" data-belir="">
            <h2 className="orta-baslik">{t.yolculuk}</h2>
            <span className="ust-etiket">{t.yolculukAlt}</span>
          </div>
          <ol className="zaman">
            {olaylar.map((o, i) => {
              const aralik = aralikParcalari(o, dil);
              const sure = sureYaz(o, dil);
              const baglanti = o.baglanti && /^https?:\/\//i.test(o.baglanti) ? o.baglanti : '';
              return (
                <li key={`${o.baslik}-${i}`} className={`olay olay-${o.tur}${o.devam ? ' devam' : ''}`} data-belir="">
                  <div className="olay-zaman">
                    {aralik.bas && <span className="olay-tarih">{aralik.bas}</span>}
                    {aralik.bit && <span className={`olay-tarih-bit${aralik.devam ? ' devam' : ''}`}>{aralik.bas ? '— ' : ''}{aralik.bit}</span>}
                    {sure && <span className="olay-sure">{sure}</span>}
                  </div>
                  <span className="olay-nokta" aria-hidden="true" />
                  <div className="olay-govde">
                    <span className="olay-tur">{turAdi(o.tur)}</span>
                    <h3 className="olay-baslik">{o.baslik}</h3>
                    {(o.kurum || o.konum) && (
                      <p className="olay-kurum">
                        {o.kurum && <span className="olay-kurum-ad">{o.kurum}</span>}
                        {o.kurum && o.konum && <span className="olay-ayrac" aria-hidden="true" />}
                        {o.konum && (
                          <span className="olay-konum">
                            <svg width="12" height="14" viewBox="0 0 12 14" aria-hidden="true"><path fill="currentColor" d="M6 0a6 6 0 0 0-6 6c0 4.2 6 8 6 8s6-3.8 6-8a6 6 0 0 0-6-6Zm0 8.2A2.2 2.2 0 1 1 6 3.8a2.2 2.2 0 0 1 0 4.4Z" /></svg>
                            {o.konum}
                          </span>
                        )}
                      </p>
                    )}
                    {o.aciklama && <p className="soluk olay-aciklama">{o.aciklama}</p>}
                    {(o.etiketler?.length || baglanti) ? (
                      <div className="olay-alt">
                        {o.etiketler?.length ? (
                          <ul className="olay-etiketler">{o.etiketler.map((e) => <li key={e}>{e}</li>)}</ul>
                        ) : null}
                        {baglanti && (
                          <a className="olay-baglanti" href={baglanti} target="_blank" rel="noopener noreferrer">
                            {baglanti.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '')} ↗
                          </a>
                        )}
                      </div>
                    ) : null}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>
      )}

      {site.araclar.length > 0 && (
        <section className="kap arac-bolum">
          <h2 className="kucuk-baslik">{t.araclar}</h2>
          <div className="arac-izgara">
            {site.araclar.map((a) => (
              <div key={a.baslik} className="arac" data-belir="">
                <h3 className="kucuk-baslik vurgu-yazi">{a.baslik}</h3>
                <p>{a.icerik}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      <Iletisim baglantilar={site.baglantilar} dil={dil} />
    </main>
  );
}
