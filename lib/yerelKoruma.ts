// Yönetim paneli uçları için koruma.
// Panel yalnızca geliştirme modunda ve yalnızca bu bilgisayardan kullanılabilir:
//  - Yayındaki sitede (NODE_ENV=production) hiç yok.
//  - Aynı ağdaki başka bir cihazdan gelen istekler reddedilir.
//  - Başka bir web sitesinden tetiklenen istekler (CSRF, DNS rebinding) reddedilir.

const YEREL_ADLAR = new Set(['localhost', '127.0.0.1', '[::1]', '::1']);

function adAyikla(deger: string | null): string | null {
  if (!deger) return null;
  try {
    return new URL(deger.includes('://') ? deger : `http://${deger}`).hostname;
  } catch {
    return null;
  }
}

export function yerelIstekMi(istek: Request): boolean {
  if (process.env.NODE_ENV !== 'development') return false;
  const host = adAyikla(istek.headers.get('host'));
  if (!host || !YEREL_ADLAR.has(host)) return false;
  const origin = istek.headers.get('origin');
  if (origin && !YEREL_ADLAR.has(adAyikla(origin) ?? '')) return false;
  const site = istek.headers.get('sec-fetch-site');
  if (site && site !== 'same-origin' && site !== 'none') return false;
  return true;
}
