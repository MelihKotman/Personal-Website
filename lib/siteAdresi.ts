// Sitenin tam adresi: paylaşım önizlemeleri, site haritası ve robots.txt için.
// Varsayılan canlı adres melihkotman.vercel.app; kendi alan adını bağlayınca Vercel'de SITE_URL ortam değişkenine yaz (örn. https://melihkotman.com).
export const SITE_ADRESI = (
  process.env.SITE_URL
  || (process.env.NODE_ENV === 'production' ? 'https://melihkotman.vercel.app' : 'http://localhost:3000')
).replace(/\/$/, '');
