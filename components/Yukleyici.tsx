'use client';

import { useEffect, useRef, useState } from 'react';

export const ACILIS_ANAHTARI = 'mk-acilis';

/** Sitenin ilk açılışında (oturum başına bir kez) görünen kısa yükleme ekranı. */
export default function Yukleyici() {
  const [var_, setVar] = useState(true);
  const [bitti, setBitti] = useState(false);
  const sayi = useRef<HTMLSpanElement>(null);
  const cubuk = useRef<HTMLSpanElement>(null);
  const [en, setEn] = useState(false);

  useEffect(() => {
    const kok = document.documentElement;
    setEn(location.pathname === '/en' || location.pathname.startsWith('/en/'));
    if (!kok.classList.contains('yukleniyor')) { setVar(false); return; }
    const sure = 1150;
    const bas = performance.now();
    let kare = 0;
    const adim = (simdi: number) => {
      const t = Math.min(1, (simdi - bas) / sure);
      const e = 1 - Math.pow(1 - t, 3);
      const n = Math.round(e * 100);
      if (sayi.current) sayi.current.textContent = String(n).padStart(3, '0');
      if (cubuk.current) cubuk.current.style.transform = `scaleX(${e})`;
      if (t < 1) { kare = requestAnimationFrame(adim); return; }
      setBitti(true);
      kok.classList.remove('yukleniyor');
      try { sessionStorage.setItem(ACILIS_ANAHTARI, '1'); } catch { /* yok say */ }
      setTimeout(() => setVar(false), 900);
    };
    kare = requestAnimationFrame(adim);
    return () => cancelAnimationFrame(kare);
  }, []);

  if (!var_) return null;
  return (
    <div className={`yukleyici${bitti ? ' bitti' : ''}`} aria-hidden="true">
      <div className="yukleyici-ic">
        <span className="yukleyici-logo"><span className="logo-kare" /> M—K</span>
        <span className="yukleyici-sayi" ref={sayi}>000</span>
        <span className="yukleyici-alt">
          <span className="yukleyici-cubuk"><span ref={cubuk} /></span>
          <span className="yukleyici-yazi">{en ? 'loading models…' : 'modeller yükleniyor…'}</span>
        </span>
      </div>
    </div>
  );
}
