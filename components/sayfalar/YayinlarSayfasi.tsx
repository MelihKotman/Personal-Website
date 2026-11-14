import Iletisim from '@/components/Iletisim';
import Ikon from '@/components/Ikon';
import RenkDongusu from '@/components/RenkDongusu';
import Ust from '@/components/Ust';
import YayinListesi from '@/components/YayinListesi';
import YayinVerisi from '@/components/YayinVerisi';
import { METIN, SAYFA_ADLARI, yerellestir, type Dil } from '@/lib/dil';
import { siteOku, yayinlariOku } from '@/lib/icerik';

export default function YayinlarSayfasi({ dil }: { dil: Dil }) {
  const t = METIN[dil];
  const site = yerellestir(siteOku(), dil);
  const yayinlar = yayinlariOku().map((y) => yerellestir(y, dil));

  return (
    <main>
      <YayinVerisi yayinlar={yayinlar} dil={dil} benimAdim={site.ad} profiller={site.akademikProfiller} />
      <RenkDongusu />
      <Ust aktif="yayinlar" dil={dil} kisaltma={site.kisaltma} durum={site.durum} ozgecmis={site.ozgecmis} />
      <section className="kap sayfa-bas">
        <h1 className="sayfa-baslik">
          <span className="satir"><span className="yukari">{SAYFA_ADLARI[dil].yayinlar}<span className="vurgu-nokta">.</span></span></span>
        </h1>
        <p className="soluk belir sayfa-giris" style={{ animationDelay: '.5s' }}>{t.yayinlarGiris}</p>
      </section>

      <YayinListesi yayinlar={yayinlar} dil={dil} />

      {site.akademikProfiller.length > 0 && (
        <section className="kap profil-sade" aria-label={t.akademikProfiller}>
          <h2 className="kucuk-baslik">{t.akademikProfiller}</h2>
          <div className="profil-sade-liste">
            {site.akademikProfiller.map((p) => (
              <a key={p.ad} className="profil-pil" href={p.url} target="_blank" rel="noopener noreferrer">
                {p.ozelIkon ? (
                  <span className="profil-logo"><Ikon tip="akademik" ozel={p.ozelIkon} boyut={20} /></span>
                ) : (
                  <Ikon tip="akademik" />
                )}
                <span className="profil-ad">{p.ad}</span>
                {p.aciklama && <span className="profil-aciklama">{p.aciklama}</span>}
              </a>
            ))}
          </div>
        </section>
      )}

      <Iletisim baglantilar={site.baglantilar} dil={dil} />
    </main>
  );
}
