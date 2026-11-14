import { yazarlariAyir } from '@/lib/bibtex';
import { kimlikBaglantisi, kimlikleri } from '@/lib/kimlik';
import { SITE_ADRESI } from '@/lib/siteAdresi';
import type { AkademikProfil, Yayin } from '@/lib/tipler';
import type { Dil } from '@/lib/dil';

/** Arama motorları için schema.org yapısal verisi (JSON-LD). Görünmez; yalnızca <script> üretir. */
export default function YayinVerisi({
  yayinlar,
  dil,
  benimAdim,
  profiller,
}: {
  yayinlar: Yayin[];
  dil: Dil;
  benimAdim: string;
  profiller: AkademikProfil[];
}) {
  const orcid = profiller.find((p) => /orcid/i.test(p.ad))?.aciklama.match(/\d{4}-\d{4}-\d{4}-\d{3}[\dX]/)?.[0];
  const soyad = benimAdim.trim().split(/\s+/).pop()?.toLocaleLowerCase('tr') ?? '';

  const kisi = (ad: string) => {
    const benim = soyad && ad.toLocaleLowerCase('tr').includes(soyad);
    return {
      '@type': 'Person',
      name: ad,
      ...(benim && orcid ? { sameAs: `https://orcid.org/${orcid}` } : {}),
    };
  };

  const liste = yayinlar.map((y) => {
    const doi = kimlikleri(y).find((k) => k.tur === 'doi');
    const url = doi ? kimlikBaglantisi(doi) : '';
    return {
      '@type': y.tur === 'Kitap bölümü' ? 'Chapter' : 'ScholarlyArticle',
      '@id': `${SITE_ADRESI}${dil === 'en' ? '/en/publications' : '/yayinlar'}#${y.id}`,
      name: y.baslik,
      author: yazarlariAyir(y.yazarlar).map(kisi),
      datePublished: y.yil,
      inLanguage: 'tr',
      ...(y.yer ? { isPartOf: { '@type': y.tur === 'Kitap bölümü' ? 'Book' : 'Periodical', name: y.yer, ...(y.yayinevi ? { publisher: { '@type': 'Organization', name: y.yayinevi } } : {}) } } : {}),
      ...(y.ozet ? { abstract: y.ozet } : {}),
      ...(url ? { sameAs: url, identifier: { '@type': 'PropertyValue', propertyID: 'DOI', value: url.replace('https://doi.org/', '') } } : {}),
    };
  });

  if (!liste.length) return null;
  const veri = { '@context': 'https://schema.org', '@graph': liste };
  // "<" kaçışı: içerik </script> ile erken kapanamasın
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(veri).replace(/</g, '\\u003c') }} />;
}
