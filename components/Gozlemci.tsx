'use client';

import { useEffect } from 'react';

/**
 * data-belir taşıyan öğeler ekrana girerken yumuşakça belirir.
 * Sayfa değişince ya da liste süzülünce yeni gelen öğeleri de yakalar.
 */
export default function Gozlemci() {
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const kok = document.documentElement;
    kok.classList.add('hareket');
    const io = new IntersectionObserver(
      (girisler) => {
        for (const g of girisler) {
          if (g.isIntersecting) {
            g.target.setAttribute('data-gorunur', '');
            io.unobserve(g.target);
          }
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    );
    const izlenen = new WeakSet<Element>();
    const tara = () => {
      document.querySelectorAll('[data-belir]:not([data-gorunur])').forEach((el) => {
        if (izlenen.has(el)) return;
        izlenen.add(el);
        io.observe(el);
      });
    };
    tara();
    const mo = new MutationObserver(tara);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
      kok.classList.remove('hareket');
    };
  }, []);
  return null;
}
