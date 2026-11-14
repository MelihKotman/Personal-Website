import Iletisim from '@/components/Iletisim';
import RenkDongusu from '@/components/RenkDongusu';
import Ust from '@/components/Ust';
import { METIN, yerellestir, type Dil } from '@/lib/dil';
import { cvOku, siteOku } from '@/lib/icerik';

/** Metinde yazarın kendi adını kalın yapar */
function Yazarlar({ metin, ben }: { metin: string; ben: string }) {
  return (
    <>
      {metin.split(', ').map((a, i, hepsi) => (
        <span key={a}>{a === ben ? <b>{a}</b> : a}{i < hepsi.length - 1 ? ', ' : ''}</span>
      ))}
    </>
  );
}

export default function CvSayfasi({ dil }: { dil: Dil }) {
  const t = METIN[dil];
  const site = yerellestir(siteOku(), dil);
  const cv = cvOku();
  const c = cv[dil];
  const k = cv.iletisim;
  const kisa = (u: string) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  return (
    <main>
      <RenkDongusu />
      <Ust aktif="cv" dil={dil} kisaltma={site.kisaltma} durum={site.durum} ozgecmis={site.ozgecmis} />

      <article className="kap cv">
        <header className="cv-bas">
          <div>
            <h1 className="cv-ad">{site.ad.toLocaleUpperCase('tr-TR')}</h1>
            <p className="cv-unvan">{c.unvan}</p>
            <p className="cv-iletisim">
              <span>{k.konum}</span>
              <a href={`mailto:${k.eposta}`}>{k.eposta}</a>
              <a href={k.github} target="_blank" rel="noopener noreferrer">{kisa(k.github)}</a>
              <a href={k.linkedin} target="_blank" rel="noopener noreferrer">{kisa(k.linkedin)}</a>
            </p>
          </div>
          {site.ozgecmis && (
            <a className="dugme dugme-kucuk dugme-ana cv-indir" href={site.ozgecmis} target="_blank" rel="noopener noreferrer">{t.cvYazdir}</a>
          )}
        </header>

        <section className="cv-bolum">
          <h2>{c.bolumler.ozet}</h2>
          <p>{c.ozet}</p>
        </section>

        <section className="cv-bolum">
          <h2>{c.bolumler.egitim}</h2>
          {c.egitim.map((e) => (
            <div key={e.kurum} className="cv-kayit">
              <div className="cv-satir"><b>{e.kurum}</b><span className="cv-tarih">{e.donem}</span></div>
              <p className="cv-alt"><i>{e.aciklama}</i></p>
            </div>
          ))}
        </section>

        <section className="cv-bolum">
          <h2>{c.bolumler.deneyim}</h2>
          {c.deneyim.map((d) => (
            <div key={`${d.baslik}-${d.donem}`} className="cv-kayit">
              <div className="cv-satir"><span><b>{d.baslik}</b> | <i>{d.kurum}</i></span><span className="cv-tarih">{d.donem}</span></div>
              <ul>{d.maddeler.map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
          ))}
        </section>

        <section className="cv-bolum">
          <h2>{c.bolumler.proje}</h2>
          {c.proje.map((p) => (
            <div key={p.ad} className="cv-kayit">
              <div className="cv-satir"><span><b>{p.ad}</b> | <i>{p.teknolojiler}</i></span></div>
              <ul>{p.maddeler.map((m) => <li key={m}>{m}</li>)}</ul>
            </div>
          ))}
        </section>

        <section className="cv-bolum">
          <h2>{c.bolumler.yayin}</h2>
          <ul>
            {c.yayin.map((y) => (
              <li key={y.baslik}>
                <Yazarlar metin={y.yazarlar} ben={site.ad} />, “<i>{y.baslik}</i>”, {y.yer}, {y.kimlik.etiket}:{' '}
                {y.kimlik.url ? <a href={y.kimlik.url} target="_blank" rel="noopener noreferrer">{y.kimlik.deger}</a> : y.kimlik.deger}{' '}
                <b>({y.tur})</b>.
              </li>
            ))}
          </ul>
        </section>

        <section className="cv-bolum">
          <h2>{c.bolumler.yetkinlik}</h2>
          <ul>{c.yetkinlik.map((y) => <li key={y.ad}><b>{y.ad}:</b> {y.deger}</li>)}</ul>
        </section>

        <section className="cv-bolum">
          <h2>{c.bolumler.diger}</h2>
          <ul>{c.diger.map((y) => <li key={y.ad}><b>{y.ad}:</b> {y.deger}</li>)}</ul>
        </section>
      </article>

      <Iletisim baglantilar={site.baglantilar} dil={dil} />
    </main>
  );
}
