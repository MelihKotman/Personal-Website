import Link from 'next/link';
import Iletisim from '@/components/Iletisim';
import RenkDongusu from '@/components/RenkDongusu';
import Ust from '@/components/Ust';
import { METIN, YOLLAR, yerellestir, type Dil } from '@/lib/dil';
import { siteOku, yayinlariOku } from '@/lib/icerik';
import { YEREL, eksikVar } from '@/lib/taslak';
import type { Proje } from '@/lib/tipler';

const paragraflar = (s: string) => s.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);

export default function VakaSayfasi({ dil, proje }: { dil: Dil; proje: Proje }) {
  const t = METIN[dil];
  const site = yerellestir(siteOku(), dil);
  const p = yerellestir(proje, dil);
  if (!p.vaka) return null;
  const v = yerellestir(p.vaka, dil);
  const yayin = v.yayinId ? yayinlariOku().map((y) => yerellestir(y, dil)).find((y) => y.id === v.yayinId) : undefined;
  const taslak = YEREL && (v.taslak || eksikVar(v));

  const bolumler = [
    { ad: t.vakaProblem, metin: v.problem },
    { ad: t.vakaVeri, metin: v.veri },
    { ad: t.vakaYontem, metin: v.yontem },
    { ad: t.vakaFarkli, metin: v.farkli },
    { ad: t.vakaSinirlar, metin: v.sinirlar },
  ].filter((b) => b.metin?.trim());

  return (
    <main>
      <RenkDongusu />
      <Ust aktif="projeler" dil={dil} kisaltma={site.kisaltma} durum={site.durum} ozgecmis={site.ozgecmis} />

      <section className="kap vaka-bas">
        {taslak && (
          <p className="taslak-uyari">
            TASLAK — yalnızca bu bilgisayarda görünür. Canlıya çıkması için <code>vaka.taslak</code> değerini <code>false</code> yap ve tüm
            [DOLDUR: …] alanlarını yaz; biri bile kalırsa sayfa canlıda gizli kalır.
          </p>
        )}
        <Link className="vaka-geri" href={YOLLAR[dil].projeler}>{t.vakaGeri}</Link>
        <span className="ust-etiket">{p.kategori} · {t.vakaCalismasi}</span>
        <h1 className="sayfa-baslik vaka-baslik">{p.baslik}<span className="vurgu-nokta">.</span></h1>
        {p.ozet && <p className="buyuk-paragraf vaka-ozet">{p.ozet}</p>}

        {p.teknolojiler.length > 0 && (
          <ul className="cipler" aria-label={t.teknolojiler}>
            {p.teknolojiler.map((x) => <li key={x}>{x}</li>)}
          </ul>
        )}
        <div className="satir-dugmeler">
          {p.github && <a className="dugme dugme-kucuk dugme-ana" href={p.github} target="_blank" rel="noopener noreferrer">{t.koduGor}</a>}
          {yayin && <Link className="dugme dugme-kucuk" href={`${YOLLAR[dil].yayinlar}#${yayin.id}`}>{t.vakaYayin}</Link>}
          {p.demo && <a className="dugme dugme-kucuk" href={p.demo} target="_blank" rel="noopener noreferrer">{t.canliDemo}</a>}
        </div>
      </section>

      {v.sonuclar?.length > 0 && (
        <section className="kap" aria-label={t.vakaSonuclar}>
          <div className="vaka-sonuclar">
            {v.sonuclar.map((s, i) => (
              <div key={i} className="vaka-sonuc">
                <b>{s.deger}</b>
                <span>{s.etiket}</span>
                {s.not && <span className="soluk">{s.not}</span>}
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="kap vaka-liste">
        {v.video && (
          <div className="vaka-bolum">
            <h2 className="kucuk-baslik">{t.vakaVideo}</h2>
            <video className="vaka-video" src={v.video} controls preload="metadata" playsInline />
          </div>
        )}
        {bolumler.map((b) => (
          <div key={b.ad} className="vaka-bolum" data-belir="">
            <h2 className="kucuk-baslik">{b.ad}</h2>
            <div className="vaka-metin">
              {paragraflar(b.metin).map((x, i) => <p key={i}>{x}</p>)}
            </div>
          </div>
        ))}
        {v.tekrar && (
          <div className="vaka-bolum" data-belir="">
            <h2 className="kucuk-baslik">{t.vakaTekrar}</h2>
            <div className="vaka-metin">
              <dl className="vaka-tekrar">
                <dt>{t.vakaOrtam}</dt><dd>{v.tekrar.ortam}</dd>
                <dt>{t.vakaVeriKaynagi}</dt><dd>{v.tekrar.veriKaynagi}</dd>
                {v.tekrar.sure && (<><dt>{t.vakaSure}</dt><dd>{v.tekrar.sure}</dd></>)}
              </dl>
              <pre className="vaka-kod" aria-label={t.vakaKomutlar}><code>{v.tekrar.komutlar}</code></pre>
            </div>
          </div>
        )}
      </section>

      <Iletisim baglantilar={site.baglantilar} dil={dil} />
    </main>
  );
}
