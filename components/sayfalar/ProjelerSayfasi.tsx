import Iletisim from '@/components/Iletisim';
import ProjeListesi from '@/components/ProjeListesi';
import RenkDongusu from '@/components/RenkDongusu';
import Ust from '@/components/Ust';
import { METIN, SAYFA_ADLARI, yerellestir, type Dil } from '@/lib/dil';
import { repoBilgisi, type RepoBilgisi } from '@/lib/github';
import { projeleriOku, siteOku } from '@/lib/icerik';
import { vakaGorunur } from '@/lib/taslak';

export default async function ProjelerSayfasi({ dil }: { dil: Dil }) {
  const t = METIN[dil];
  const site = yerellestir(siteOku(), dil);
  const projeler = projeleriOku().map((p) => yerellestir(p, dil));
  const profil = site.github.url.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');

  const repolar = await Promise.all([
    ...projeler.map((p) => (p.github ? repoBilgisi(p.github) : Promise.resolve(null))),
  ]);
  const github: Record<string, RepoBilgisi | null> = Object.fromEntries(projeler.map((p, i) => [p.id, repolar[i]]));
  const vakalar = Object.fromEntries(projeler.map((p) => [p.id, vakaGorunur(p)]));
  const devamEdenler = projeler.filter((p) => p.durum === 'devam');
  const tamamlananlar = projeler.filter((p) => p.durum !== 'devam');
  const bolumlu = devamEdenler.length > 0;

  return (
    <main className="sayfa-koyu" data-tema="koyu">
      <RenkDongusu />
      <Ust aktif="projeler" dil={dil} kisaltma={site.kisaltma} koyu durum={site.durum} ozgecmis={site.ozgecmis} />
      <section className="kap sayfa-bas">
        <h1 className="sayfa-baslik">
          <span className="satir"><span className="yukari">{SAYFA_ADLARI[dil].projeler}<span className="vurgu-nokta">.</span></span></span>
        </h1>
        <p className="belir sayfa-giris soluk-koyu" style={{ animationDelay: '.5s' }}>{t.projelerGiris}</p>
        <a className="proje-github-baglanti belir" style={{ animationDelay: '.6s' }} href={site.github.url} target="_blank" rel="noopener noreferrer">
          {site.github.kullanici ? `@${site.github.kullanici}` : profil || 'GitHub'} · {t.tumKodBurada} →
        </a>
      </section>

      {bolumlu && (
        <ProjeListesi
          projeler={devamEdenler}
          githubUrl={site.github.url}
          github={github}
          dil={dil}
          vakalar={vakalar}
          baslik={t.devamEden}
          sayi={devamEdenler.length}
          kimlik="devam-eden"
        />
      )}
      {tamamlananlar.length > 0 && (
        <ProjeListesi
          projeler={tamamlananlar}
          githubUrl={site.github.url}
          github={github}
          dil={dil}
          vakalar={vakalar}
          baslik={bolumlu ? t.tamamlanan : undefined}
          sayi={bolumlu ? tamamlananlar.length : undefined}
          kimlik={bolumlu ? 'tamamlanan' : undefined}
        />
      )}

      <Iletisim baglantilar={site.baglantilar} dil={dil} />
    </main>
  );
}
