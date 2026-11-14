import type { MetadataRoute } from 'next';
import { YOLLAR, type SayfaAnahtari } from '@/lib/dil';
import { projeleriOku, siteOku } from '@/lib/icerik';
import { SITE_ADRESI } from '@/lib/siteAdresi';
import { vakaGorunur } from '@/lib/taslak';

export default function sitemap(): MetadataRoute.Sitemap {
  const sayfalar: SayfaAnahtari[] = ['ana', 'projeler', 'yayinlar', 'hakkimda', 'cv'];
  const ana: MetadataRoute.Sitemap = sayfalar.map((s) => ({
    url: `${SITE_ADRESI}${YOLLAR.tr[s] === '/' ? '' : YOLLAR.tr[s]}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: s === 'ana' ? 1 : 0.8,
    alternates: { languages: { tr: `${SITE_ADRESI}${YOLLAR.tr[s] === '/' ? '' : YOLLAR.tr[s]}`, en: `${SITE_ADRESI}${YOLLAR.en[s]}` } },
  }));
  // Yalnızca yayına hazır vaka çalışmaları
  const vakalar: MetadataRoute.Sitemap = projeleriOku().filter(vakaGorunur).map((p) => ({
    url: `${SITE_ADRESI}${YOLLAR.tr.projeler}/${p.id}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
    alternates: { languages: { tr: `${SITE_ADRESI}${YOLLAR.tr.projeler}/${p.id}`, en: `${SITE_ADRESI}${YOLLAR.en.projeler}/${p.id}` } },
  }));
  return [...ana, ...vakalar];
}
