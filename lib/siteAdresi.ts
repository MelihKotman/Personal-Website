// Sitenin tam adresi: paylaşım önizlemeleri, site haritası ve robots.txt için.
// Kendi alan adını bağlayınca Vercel'de SITE_URL ortam değişkenine yaz (örn. https://melihkotman.com).
export const SITE_ADRESI = (
  process.env.SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '')
  || 'http://localhost:3000'
).replace(/\/$/, '');
