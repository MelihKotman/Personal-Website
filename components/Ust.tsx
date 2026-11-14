'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';

import { METIN, SAYFA_ADLARI, YOLLAR, type Dil, type SayfaAnahtari } from '@/lib/dil';

const ANAHTARLAR: SayfaAnahtari[] = ['ana', 'projeler', 'yayinlar', 'hakkimda'];

interface Props {
  aktif: SayfaAnahtari;
  dil?: Dil;
  kisaltma: string;
  /** Sayfanın en üstü koyu mu (boşluğun rengi için) */
  koyu?: boolean;
  /** Ana sayfada hero kendi boşluğunu bırakır */
  bosluk?: boolean;
  durum?: string;
  ozgecmis?: string;
}

export default function Ust({ aktif, dil = 'tr', kisaltma, koyu = false, bosluk = true, durum = '', ozgecmis = '' }: Props) {
  const t = METIN[dil];
  const SAYFALAR = ANAHTARLAR.map((k) => ({ k, href: YOLLAR[dil][k], ad: SAYFA_ADLARI[dil][k] }));
  const obur: Dil = dil === 'en' ? 'tr' : 'en';
  const [tema, setTema] = useState<'koyu' | 'acik'>(koyu ? 'koyu' : 'acik');
  const [kaydi, setKaydi] = useState(false);
  const [gizli, setGizli] = useState(false);
  const [menu, setMenu] = useState(false);
  const cubuk = useRef<HTMLElement>(null);
  const ilerleme = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    let son = window.scrollY;
    let bekliyor = false;
    const guncelle = () => {
      bekliyor = false;
      const y = window.scrollY;
      const h = cubuk.current?.offsetHeight ?? 72;
      setKaydi(y > 8);
      if (Math.abs(y - son) > 6) {
        setGizli(y > son && y > 240);
        son = y;
      }
      // Başlığın hemen altındaki bölüm koyu mu? (iç içe bölümlerde en içteki kazanır)
      let secilen: Element | null = null;
      document.querySelectorAll('[data-tema]').forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top <= h && r.bottom > h) secilen = el;
      });
      setTema((secilen as Element | null)?.getAttribute('data-tema') === 'koyu' ? 'koyu' : 'acik');
      const toplam = document.documentElement.scrollHeight - window.innerHeight;
      if (ilerleme.current) ilerleme.current.style.transform = `scaleX(${toplam > 0 ? y / toplam : 0})`;
    };
    let bitis: ReturnType<typeof setTimeout> | undefined;
    const kaydir = () => {
      if (!bekliyor) { bekliyor = true; requestAnimationFrame(guncelle); }
      clearTimeout(bitis);
      bitis = setTimeout(guncelle, 150); // kaydırma bitince bir kez daha
    };
    guncelle();
    // Kaydırma konumu geri yüklenince ya da yazı tipleri gelince bir kez daha bak
    const ilk = setTimeout(guncelle, 300);
    window.addEventListener('load', guncelle);
    window.addEventListener('scroll', kaydir, { passive: true });
    window.addEventListener('resize', kaydir);
    return () => {
      window.removeEventListener('scroll', kaydir);
      window.removeEventListener('resize', kaydir);
      clearTimeout(bitis);
      clearTimeout(ilk);
      window.removeEventListener('load', guncelle);
    };
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('menu-acik', menu);
    if (!menu) return;
    const tus = (e: KeyboardEvent) => { if (e.key === 'Escape') setMenu(false); };
    window.addEventListener('keydown', tus);
    return () => window.removeEventListener('keydown', tus);
  }, [menu]);

  const sinif = [
    'ust-cubuk',
    `tema-${menu ? 'koyu' : tema}`,
    kaydi ? 'kaydi' : '',
    gizli && !menu ? 'gizli' : '',
    menu ? 'acik' : '',
  ].filter(Boolean).join(' ');

  return (
    <>
      <header ref={cubuk} className={sinif}>
        <div className="kap ust">
          <Link href={YOLLAR[dil].ana} className="logo" aria-label={SAYFA_ADLARI[dil].ana}>
            <span className="logo-kare" aria-hidden="true" />
            <span>{kisaltma}</span>
          </Link>

          <nav className="ust-nav" aria-label={dil === 'en' ? 'Pages' : 'Sayfalar'}>
            {SAYFALAR.map((s, i) => (
              <Link key={s.href} href={s.href} aria-current={aktif === s.k ? 'page' : undefined}>
                <span className="nav-no">{String(i + 1).padStart(2, '0')}</span>
                {s.ad}
              </Link>
            ))}
          </nav>

          <div className="ust-sag">
            {durum && (
              <span className="durum" title={durum}>
                <i aria-hidden="true" />
                <span>{durum}</span>
              </span>
            )}
            {ozgecmis && (
              <a className="ust-cv" href={ozgecmis} target="_blank" rel="noopener noreferrer">CV</a>
            )}
            <Link className="dil-dugme" href={YOLLAR[obur][aktif]} hrefLang={obur} title={t.dilDegistir} aria-label={t.dilDegistir}>
              <span className={dil === 'tr' ? 'secili' : ''}>TR</span>
              <span className={dil === 'en' ? 'secili' : ''}>EN</span>
            </Link>
            <a className="ust-dugme" href="#iletisim">{t.iletisim}</a>
            <button
              type="button"
              className="menu-dugme"
              aria-expanded={menu}
              aria-controls="mobil-menu"
              aria-label={menu ? t.menuKapat : t.menuAc}
              onClick={() => setMenu((m) => !m)}
            >
              <span /><span />
            </button>
          </div>
        </div>
        <span ref={ilerleme} className="ust-ilerleme" aria-hidden="true" />
      </header>

      {bosluk && <div className={`ust-bosluk${koyu ? ' koyu' : ''}`} data-tema={koyu ? 'koyu' : undefined} aria-hidden="true" />}

      <div id="mobil-menu" className={`mobil-menu${menu ? ' acik' : ''}`} aria-hidden={!menu}>
        <nav aria-label={dil === 'en' ? 'Mobile menu' : 'Mobil menü'}>
          {SAYFALAR.map((s, i) => (
            <Link
              key={s.href}
              href={s.href}
              tabIndex={menu ? 0 : -1}
              aria-current={aktif === s.k ? 'page' : undefined}
              style={{ '--i': i } as React.CSSProperties}
              onClick={() => setMenu(false)}
            >
              <span className="nav-no">{String(i + 1).padStart(2, '0')}</span>
              {s.ad}
            </Link>
          ))}
        </nav>
        <div className="mobil-alt">
          {durum && <span className="durum"><i aria-hidden="true" /><span>{durum}</span></span>}
          <Link href={YOLLAR[obur][aktif]} hrefLang={obur} tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)}>{obur.toUpperCase()}</Link>
          <a href="#iletisim" tabIndex={menu ? 0 : -1} onClick={() => setMenu(false)}>{t.iletisimeGec}</a>
        </div>
      </div>
    </>
  );
}
