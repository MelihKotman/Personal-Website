'use client';

import { useEffect } from 'react';
import { RENKLER, SAHNE_SURESI } from '@/lib/sahneler';

export const RENK_ANAHTARI = 'mk-sahne';

/** Ana sayfadaki animasyonun rengini alt sayfalarda da sürdürür: kaldığı renkten devam eder. */
export default function RenkDongusu() {
  useEffect(() => {
    const kok = document.documentElement;
    let i = 0;
    try { i = Number(sessionStorage.getItem(RENK_ANAHTARI)) || 0; } catch { /* depolama kapalı olabilir */ }
    const uygula = () => {
      kok.style.setProperty('--vurgu', RENKLER[i % RENKLER.length]);
      try { sessionStorage.setItem(RENK_ANAHTARI, String(i % RENKLER.length)); } catch { /* yok say */ }
    };
    uygula();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => kok.style.removeProperty('--vurgu');
    const id = setInterval(() => { i++; uygula(); }, SAHNE_SURESI);
    return () => {
      clearInterval(id);
      kok.style.removeProperty('--vurgu');
    };
  }, []);
  return null;
}
