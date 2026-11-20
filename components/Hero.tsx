'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  BANT_METINLERI, BANT_METINLERI_EN, FIILLER, FIILLER_EN, MODELLER, MODELLER_EN, RENKLER, SAHNE_ETIKETLERI, SAHNE_SURESI,
  sahneVerisi, yuzde,
} from '@/lib/sahneler';
import { METIN, type Dil } from '@/lib/dil';
import { RENK_ANAHTARI } from './RenkDongusu';

export default function Hero({ ad, dil = 'tr' }: { ad: string; dil?: Dil }) {
  const t = METIN[dil];
  const e = (k: keyof typeof SAHNE_ETIKETLERI) => SAHNE_ETIKETLERI[k][dil === 'en' ? 1 : 0];
  const FIIL = dil === 'en' ? FIILLER_EN : FIILLER;
  const MODEL = dil === 'en' ? MODELLER_EN : MODELLER;
  const BANT = dil === 'en' ? BANT_METINLERI_EN : BANT_METINLERI;
  const v = useMemo(sahneVerisi, []);
  const [sahne, setSahne] = useState(0);
  const [hazir, setHazir] = useState(false);
  const [durdu, setDurdu] = useState(false);
  const [tik, setTik] = useState(0);
  // Sekme arka plandaysa ya da hero ekrandan çıktıysa döngü durur (telefonda pil ve akıcılık için)
  const heroRef = useRef<HTMLElement>(null);
  const [gorunur, setGorunur] = useState(true);
  const [sekmeAcik, setSekmeAcik] = useState(true);

  useEffect(() => {
    const sekme = () => setSekmeAcik(document.visibilityState === 'visible');
    sekme();
    document.addEventListener('visibilitychange', sekme);
    const el = heroRef.current;
    const gozlem = el ? new IntersectionObserver((e) => setGorunur(e[0].isIntersecting), { threshold: 0.05 }) : null;
    if (el && gozlem) gozlem.observe(el);
    return () => { document.removeEventListener('visibilitychange', sekme); gozlem?.disconnect(); };
  }, []);

  // Açılış: noktalar ortada doğar, sonra ilk sahneye dağılır
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setDurdu(true);
      setHazir(true);
      return;
    }
    const t = setTimeout(() => setHazir(true), 700);
    return () => clearTimeout(t);
  }, []);

  // Sahne döngüsü
  useEffect(() => {
    if (!hazir || durdu || !gorunur || !sekmeAcik) return;
    setTik((t) => t + 1);
    const id = setInterval(() => {
      setSahne((s) => (s + 1) % 10);
      setTik((t) => t + 1);
    }, SAHNE_SURESI);
    return () => clearInterval(id);
  }, [hazir, durdu, gorunur, sekmeAcik]);

  // Sahnenin rengi tüm sayfaya yayılır
  useEffect(() => {
    document.documentElement.style.setProperty('--vurgu', RENKLER[sahne]);
    if (hazir) try { sessionStorage.setItem(RENK_ANAHTARI, String(sahne)); } catch { /* yok say */ }
  }, [sahne, hazir]);
  useEffect(() => () => {
    document.documentElement.style.removeProperty('--vurgu');
  }, []);

  const k = (i: number) => `katman${hazir && i === sahne ? ' aktif' : ''}`;
  const kelimeler = ad.split(/\s+/);
  const bant = [...BANT[sahne], ...BANT[sahne]];

  return (
    <>
      <section ref={heroRef} className="hero" data-tema="koyu">
        <div className="sahne" aria-hidden="true">
          <svg viewBox="0 0 1280 720" preserveAspectRatio="none">
            <defs>
              <pattern id="izgara" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M40 0H0V40" fill="none" stroke="#1B1B1D" strokeWidth="1" />
              </pattern>
              <linearGradient id="solgecis" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0" stopColor="#0B0B0C" />
                <stop offset="1" stopColor="#0B0B0C" stopOpacity="0" />
              </linearGradient>
            </defs>
            <rect x="560" y="0" width="720" height="720" fill="url(#izgara)" />
            <rect x="560" y="0" width="320" height="720" fill="url(#solgecis)" />
            <g transform="translate(248 0) scale(0.8 1)" fill="none">
              <g className={k(0)}>
                <path className="ciz gec" pathLength={1} d={v.residYol} stroke="#4A4A4A" strokeWidth="1.5" />
                <line className="ciz vurgu-cizgi" pathLength={1} x1="440" y1="581" x2="1200" y2="159" strokeWidth="3" />
              </g>
              <g className={k(1)}>
                <g stroke="#3F3F3F" strokeWidth="2" strokeDasharray="6 8" className="kesikli">
                  <ellipse cx="600" cy="230" rx="140" ry="118" />
                  <ellipse cx="1040" cy="300" rx="140" ry="118" />
                  <ellipse cx="800" cy="520" rx="140" ry="118" />
                </g>
                <path className="ciz gec" pathLength={1} d="M582 230H618M600 214V246M1022 300H1058M1040 284V316M782 520H818M800 504V536" stroke="#FFFFFF" strokeWidth="3" />
              </g>
              <g className={k(2)}>
                <g stroke="#3F3F3F" strokeWidth="2" strokeDasharray="6 8" className="kesikli">
                  <path d="M770 80 C 840 250, 700 450, 770 640" />
                  <path d="M870 80 C 940 250, 800 450, 870 640" />
                </g>
                <path className="ciz" pathLength={1} d="M820 80 C 890 250, 750 450, 820 640" stroke="#FFFFFF" strokeWidth="3" />
              </g>
              <g className={k(3)}>
                <line className="ciz vurgu-cizgi" pathLength={1} x1="440" y1="583" x2="1220" y2="137" strokeWidth="3" />
                <line className="ciz gec" pathLength={1} x1="785" y1="282" x2="875" y2="438" stroke="#BDBDBD" strokeWidth="2" />
              </g>
              <g className={k(4)}>
                <path className="ciz" pathLength={1} d={v.rfYol} stroke="#9A9A9A" strokeWidth="2" />
              </g>
              <g className={k(5)}>
                <rect className="vurgu-dolgu" x="999" y="80" width="221" height="580" opacity="0.1" />
                <line className="kesikli" x1="999" y1="80" x2="999" y2="660" stroke="#5C5C5C" strokeWidth="2" strokeDasharray="6 8" />
                <path className="ciz" pathLength={1} d={v.tsGecmis} stroke="#7A7A7A" strokeWidth="2" />
                <path className="ciz gec vurgu-cizgi" pathLength={1} d={v.tsTahmin} strokeWidth="2.5" />
              </g>
              <g className={k(6)}>
                <ellipse className="kesikli" cx="780" cy="380" rx="190" ry="150" stroke="#3F3F3F" strokeWidth="2" strokeDasharray="6 8" />
                <path className="ciz gec vurgu-cizgi" pathLength={1} d={v.anomYol} strokeWidth="2" />
              </g>
              <g className={k(7)}>
                <path className="ciz" pathLength={1} d={v.agYol} stroke="#333336" strokeWidth="1" />
              </g>
              <g className={k(8)}>
                <rect className="ciz" pathLength={1} x="548" y="198" width="168" height="168" stroke="#FFFFFF" strokeWidth="3" />
                <path className="ciz gec" pathLength={1} d="M716 198L940 230M716 366L940 266" stroke="#7A7A7A" strokeWidth="2" />
                {[0, 1, 2, 3].flatMap((r) =>
                  [0, 1, 2, 3].map((c) => {
                    const vurgulu = c === 1 || (r === 1 && c !== 3);
                    return (
                      <rect
                        key={`${r}-${c}`}
                        className={vurgulu ? 'vurgu-dolgu' : undefined}
                        fill={vurgulu ? undefined : '#2A2A2C'}
                        x={940 + c * 44}
                        y={230 + r * 44}
                        width="36"
                        height="36"
                      />
                    );
                  }),
                )}
              </g>
              <g className={k(9)}>
                <path className="ciz vurgu-cizgi" pathLength={1} d={v.ragYol} strokeWidth="2" />
              </g>
            </g>
          </svg>

          <div className={k(0)}>
            <span className="etiket" style={{ left: '85.6%', top: '18%' }}>y = wx + b</span>
            <span className="etiket" style={{ left: '48.7%', top: '86%' }}>{e('artiklar')}</span>
          </div>
          <div className={k(1)}>
            <span className="etiket" style={{ left: '48.7%', top: '11%' }}>{e('merkezler')}</span>
          </div>
          <div className={k(2)}>
            <span className="etiket" style={{ left: '48.7%', top: '13.9%' }}>{e('sinifA')}</span>
            <span className="etiket etiket-vurgu" style={{ left: '88.1%', top: '13.9%' }}>{e('sinifB')}</span>
            <span className="etiket" style={{ left: '67%', top: '86%' }}>{e('kararSiniri')}</span>
          </div>
          <div className={k(3)}>
            <span className="etiket etiket-vurgu" style={{ left: '89.4%', top: '31.3%' }}>PC1</span>
            <span className="etiket" style={{ left: '74.7%', top: '61.8%' }}>PC2</span>
          </div>
          <div className={k(4)}>
            <span className="etiket ortala" style={{ left: '54.4%', top: '15%' }}>{e('agac')} 1</span>
            <span className="etiket ortala" style={{ left: '70.6%', top: '15%' }}>{e('agac')} 2</span>
            <span className="etiket ortala" style={{ left: '86.9%', top: '15%' }}>{e('agac')} 3</span>
            <span className="etiket ortala" style={{ left: '70.6%', top: '80%' }}>{e('cogunluk')}</span>
          </div>
          <div className={k(5)}>
            <span className="etiket" style={{ left: '48.7%', top: '13%' }}>{e('gecmis')}</span>
            <span className="etiket etiket-vurgu" style={{ left: '83%', top: '13%' }}>{e('tahmin')}</span>
          </div>
          <div className={k(6)}>
            <span className="etiket" style={{ left: '56.9%', top: '26%' }}>{e('normal')}</span>
            <span className="etiket etiket-vurgu" style={{ left: '80%', top: '15%' }}>{e('anomali')}</span>
          </div>
          <div className={k(7)}>
            <span className="etiket ortala" style={{ left: '50.6%', top: '26%' }}>{e('girdi')}</span>
            <span className="etiket ortala" style={{ left: '72.5%', top: '14%' }}>{e('gizli')}</span>
            <span className="etiket ortala etiket-vurgu" style={{ left: '94.4%', top: '37%' }}>{e('cikti')}</span>
          </div>
          <div className={k(8)}>
            <span className="etiket" style={{ left: '51.9%', top: '16%' }}>{e('goruntu')}</span>
            <span className="etiket" style={{ left: '78.1%', top: '26%' }}>{e('ozellik')}</span>
          </div>
          <div className={k(9)}>
            <span className="etiket" style={{ left: '48.7%', top: '20%' }}>{e('vektor')}</span>
            <span className="llm-daire">LLM</span>
            <span className="yanit-kutu"><span /><span /><span style={{ width: '60%' }} /></span>
            <span className="etiket etiket-vurgu" style={{ left: '87.5%', top: '33%' }}>{e('yanit')}</span>
          </div>

          {v.L[sahne].map((p, i) => {
            const px = hazir ? p.x : 830 + v.jit[i][0];
            const py = hazir ? p.y : 370 + v.jit[i][1];
            const konum = yuzde(px, py);
            const vur = p.f === 'A';
            const boy = hazir ? (vur ? 12 : v.boy[i]) : 4;
            return (
              <span
                key={i}
                className="nokta"
                style={{ left: `${konum.x}%`, top: `${konum.y}%`, transitionDelay: `${Math.round((Math.max(0, px - 440) / 780) * 380)}ms` }}
              >
                <span
                  className={`ic${vur ? ' ic-vurgu' : ''}`}
                  style={{
                    width: boy,
                    height: boy,
                    backgroundColor: vur ? undefined : p.f,
                    opacity: hazir ? 1 : 0,
                    animationDelay: `${-((i * 0.37) % 4.5)}s`,
                  }}
                />
              </span>
            );
          })}
        </div>

        <div className="hero-metin kap">
          <p className="belir" style={{ animationDelay: '.1s', fontSize: 20, fontWeight: 500, margin: 0 }}>{t.merhaba}</p>
          <h1 className="hero-ad ozel-yazi">
            {kelimeler.map((kelime, i) => (
              <span className="satir" key={kelime + i}>
                <span className="yukari" style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
                  {kelime}
                  {i === kelimeler.length - 1 && <span className="vurgu-nokta">.</span>}
                </span>
              </span>
            ))}
          </h1>
          <div className="hero-cumle belir" style={{ animationDelay: '1.1s' }}>
            <span>{t.cumleBas}</span>
            <span className="gizli">{FIIL[sahne]}</span>
            <span className="donen vurgu-yazi ozel-yazi" aria-hidden="true">
              <span style={{ transform: `translateY(${-1.2 * sahne}em)` }}>
                {FIIL.map((f) => <span key={f}>{f}</span>)}
              </span>
            </span>
            <span>{t.cumleSon}</span>
          </div>
          <div className="hero-kontrol belir" style={{ animationDelay: '1.3s' }}>
            <button
              type="button"
              className="durdur"
              onClick={() => setDurdu((d) => !d)}
              aria-label={durdu ? t.animasyonBaslat : t.animasyonDurdur}
            >
              {durdu ? (
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2 L13 8 L4 14 Z" fill="currentColor" /></svg>
              ) : (
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
                  <rect x="3" y="2" width="3.5" height="12" fill="currentColor" />
                  <rect x="9.5" y="2" width="3.5" height="12" fill="currentColor" />
                </svg>
              )}
            </button>
            <div className="model-blok">
              <span className="gizli">{MODEL[sahne]}</span>
              <span className="model-ad vurgu-yazi" aria-hidden="true">
                <span style={{ transform: `translateY(${-20 * sahne}px)` }}>
                  {MODEL.map((m) => <span key={m}>{m}</span>)}
                </span>
              </span>
              <span className="ilerleme" aria-hidden="true">
                <span
                  key={tik}
                  style={{
                    animationDuration: `${SAHNE_SURESI}ms`,
                    animationPlayState: durdu || !hazir ? 'paused' : 'running',
                  }}
                />
              </span>
            </div>
          </div>
        </div>
      </section>

      <div className="bant" aria-label={t.calismaAlanlari}>
        <div className="bant-ic">
          {[0, 1].map((kopya) => (
            <span key={kopya} aria-hidden={kopya === 1 ? true : undefined}>
              {bant.map((t, i) => (
                <span key={i} className="bant-oge">{t}<span className="bant-ayrac">/</span></span>
              ))}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}
