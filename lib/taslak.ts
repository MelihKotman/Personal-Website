import type { Proje, Site } from './tipler';

/** Yerelde (npm run dev) taslaklar görünür; canlı yayında (build) görünmez. */
export const YEREL = process.env.NODE_ENV !== 'production';

/** Doldurulmamış yer tutucu ("[DOLDUR: …]") kaldıysa içerik asla yayınlanmaz. */
export const eksikVar = (v: unknown) => JSON.stringify(v ?? '').includes('[DOLDUR');

/** Vaka çalışması sayfası bu ortamda görünsün mü? */
export function vakaGorunur(p: Proje): boolean {
  if (!p.vaka) return false;
  return YEREL || (!p.vaka.taslak && !eksikVar(p.vaka));
}

/** Araştırma sayfası (ve menüdeki bağlantısı) bu ortamda görünsün mü? */
