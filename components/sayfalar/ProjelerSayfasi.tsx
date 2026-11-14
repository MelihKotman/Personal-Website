import { OkIkonu } from '@/components/Ikon';
import Iletisim from '@/components/Iletisim';
import ProjeListesi from '@/components/ProjeListesi';
import RenkDongusu from '@/components/RenkDongusu';
import Ust from '@/components/Ust';
import { METIN, SAYFA_ADLARI, yerellestir, type Dil } from '@/lib/dil';
import { profilBilgisi, repoBilgisi, type RepoBilgisi } from '@/lib/github';
import { gorselBoyutu } from '@/lib/gorselBoyutu';
import { projeleriOku, siteOku } from '@/lib/icerik';
import { sahneVerisi } from '@/lib/sahneler';

export default async function ProjelerSayfasi({ dil }: { dil: Dil }) {
  const t = METIN[dil];
  const site = yerellestir(siteOku(), dil);
  const projeler = projeleriOku().map((p) => yerellestir(p, dil));
  const hucreler = sahneVerisi().hucreler.slice(0, 22 * 5);
  const profil = site.github.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  const [profilVeri, ...repolar] = await Promise.all([
    profilBilgisi(site.github.url, site.github.kullanici),
    ...projeler.map((p) => (p.github ? repoBilgisi(p.github) : Promise.resolve(null))),
  ]);
  const github: Record<string, RepoBilgisi | null> = Object.fromEntries(projeler.map((p, i) => [p.id, repolar[i]]));

  return (
    <main className="sayfa-koyu" data-tema="koyu">
      <RenkDongusu />
      <Ust aktif="projeler" dil={dil} kisaltma={site.kisaltma} koyu durum={site.durum} ozgecmis={site.ozgecmis} />
      <section className="kap sayfa-bas">
        <h1 className="sayfa-baslik">
          <span className="satir"><span className="yukari">{SAYFA_ADLARI[dil].projeler}<span className="vurgu-nokta">.</span></span></span>
        </h1>
        <p className="belir sayfa-giris soluk-koyu" style={{ animationDelay: '.5s' }}>{t.projelerGiris}</p>
      </section>

      <section className="kap">
        <a className="github-serit belir" style={{ animationDelay: '.6s' }} href={site.github.url} target="_blank" rel="noopener noreferrer">
          <span className="github-serit-metin">
            <span className="ust-etiket">{t.tumKodBurada}</span>
            <span className="github-serit-ad">{site.github.kullanici ? `@${site.github.kullanici}` : profil || 'GitHub'}</span>
            {profilVeri && (
              <span className="github-serit-sayilar">
                <span><b>{profilVeri.repo}</b> {t.acikRepo}</span>
                <span><b>{profilVeri.takipci}</b> {t.takipci}</span>
              </span>
            )}
          </span>
          <span className="katki katki-kucuk" aria-hidden="true">
            {hucreler.map((o, i) => (
              <span key={i} style={{ opacity: o, '--i': (i % 22) + Math.floor(i / 22) } as React.CSSProperties} />
            ))}
          </span>
          <OkIkonu />
        </a>
      </section>

      <ProjeListesi
        projeler={projeler}
        githubUrl={site.github.url}
        github={github}
        boyutlar={Object.fromEntries(projeler.map((p) => [p.id, gorselBoyutu(p.gorsel)]))}
        dil={dil}
      />

      <Iletisim baglantilar={site.baglantilar} dil={dil} />
    </main>
  );
}
