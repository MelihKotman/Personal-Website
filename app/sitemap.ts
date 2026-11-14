import type { MetadataRoute } from 'next';
import { YOLLAR, type SayfaAnahtari } from '@/lib/dil';
import { SITE_ADRESI } from '@/lib/siteAdresi';

const SAYFALAR: SayfaAnahtari[] = ['ana', 'projeler', 'yayinlar', 'hakkimda'];

export default function sitemap(): MetadataRoute.Sitemap {
  return SAYFALAR.map((s) => ({
    url: `${SITE_ADRESI}${YOLLAR.tr[s] === '/' ? '' : YOLLAR.tr[s]}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: s === 'ana' ? 1 : 0.8,
    alternates: { languages: { tr: `${SITE_ADRESI}${YOLLAR.tr[s] === '/' ? '' : YOLLAR.tr[s]}`, en: `${SITE_ADRESI}${YOLLAR.en[s]}` } },
  }));
}
