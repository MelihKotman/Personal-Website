import type { MetadataRoute } from 'next';
import { SITE_ADRESI } from '@/lib/siteAdresi';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: `${SITE_ADRESI}/sitemap.xml`,
  };
}
