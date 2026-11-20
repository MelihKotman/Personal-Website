import { SITE_ADRESI } from '@/lib/siteAdresi';
import type { Dil } from '@/lib/dil';

type Baglanti = { url: string };

/**
 * Ana sayfa için schema.org Person verisi (JSON-LD).
 * Google'ın adını aratan birine profillerini (GitHub, ORCID, LinkedIn…) tek bir kişi olarak bağlamasına yardım eder.
 * Bağlantılar site.json'dan gelir; yeni profil eklenince burası kendiliğinden güncellenir.
 */
export default function KisiVerisi({
  ad, unvan, okul, kisaca, portre, baglantilar, dil,
}: {
  ad: string; unvan: string; okul: string; kisaca: string; portre?: string;
  baglantilar: Baglanti[]; dil: Dil;
}) {
  const sameAs = Array.from(new Set(
    baglantilar.map((b) => b.url).filter((u) => /^https?:\/\//.test(u)).map((u) => u.replace(/\/$/, '')),
  ));
  const eposta = baglantilar.map((b) => b.url).find((u) => u.startsWith('mailto:'));
  const veri = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': `${SITE_ADRESI}/#kisi`,
    name: ad,
    url: dil === 'en' ? `${SITE_ADRESI}/en` : SITE_ADRESI,
    description: kisaca,
    jobTitle: unvan,
    ...(portre ? { image: `${SITE_ADRESI}${portre}` } : {}),
    ...(eposta ? { email: eposta } : {}),
    affiliation: { '@type': 'CollegeOrUniversity', name: okul },
    sameAs,
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(veri).replace(/</g, '\\u003c') }} />;
}
