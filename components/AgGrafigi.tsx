'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { yazarlariAyir } from '@/lib/bibtex';
import { METIN, type Dil } from '@/lib/dil';
import type { Yayin } from '@/lib/tipler';

type Tur = 'ben' | 'kisi' | 'yayin';
interface Dugum {
  id: string;
  ad: string;
  tur: Tur;
  yil?: string;
  sayi: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  sabit?: boolean;
}

const W = 1000;
const H = 560;
const MERKEZ = { x: W / 2, y: H / 2 };

function anahtar(ad: string) {
  return ad.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/[^a-z]/g, '');
}

function agKur(yayinlar: Yayin[], benimAdim: string) {
  const dugumler: Dugum[] = [{ id: 'ben', ad: benimAdim, tur: 'ben', sayi: yayinlar.length, ...MERKEZ, vx: 0, vy: 0, sabit: true }];
  const kenarlar: [number, number, number][] = []; // [a, b, istenen uzunluk]
  const kisiSira = new Map<string, number>();

  yayinlar.forEach((y, i) => {
    const aci = (i / Math.max(1, yayinlar.length)) * Math.PI * 2 - Math.PI / 2;
    const yi = dugumler.push({
      id: `y:${y.id}`, ad: y.baslik, tur: 'yayin', yil: y.yil, sayi: 1,
      x: MERKEZ.x + Math.cos(aci) * 150, y: MERKEZ.y + Math.sin(aci) * 120, vx: 0, vy: 0,
    }) - 1;
    kenarlar.push([0, yi, 180]);

    yazarlariAyir(y.yazarlar)
      .filter((a) => !/[[\]]/.test(a) && !/kotman/i.test(a))
      .forEach((ad, j) => {
        const k = anahtar(ad);
        let ki = kisiSira.get(k);
        if (ki === undefined) {
          const a2 = aci + (j - 1) * 0.5;
          ki = dugumler.push({
            id: `k:${k}`, ad, tur: 'kisi', sayi: 0,
            x: MERKEZ.x + Math.cos(a2) * 280, y: MERKEZ.y + Math.sin(a2) * 200, vx: 0, vy: 0,
          }) - 1;
          kisiSira.set(k, ki);
        }
        dugumler[ki].sayi++;
        kenarlar.push([yi, ki, 125]);
      });
  });
  return { dugumler, kenarlar };
}

function adim(d: Dugum[], kenar: [number, number, number][], isi: number) {
  for (let i = 0; i < d.length; i++) {
    for (let j = i + 1; j < d.length; j++) {
      const dx = d[j].x - d[i].x;
      const dy = d[j].y - d[i].y;
      const m2 = Math.max(dx * dx + dy * dy, 64);
      const m = Math.sqrt(m2);
      const f = (9000 / m2) * isi;
      d[i].vx -= (dx / m) * f; d[i].vy -= (dy / m) * f;
      d[j].vx += (dx / m) * f; d[j].vy += (dy / m) * f;
    }
  }
  for (const [a, b, L] of kenar) {
    const dx = d[b].x - d[a].x;
    const dy = d[b].y - d[a].y;
    const m = Math.max(Math.hypot(dx, dy), 1);
    const f = (m - L) * 0.04 * isi;
    d[a].vx += (dx / m) * f; d[a].vy += (dy / m) * f;
    d[b].vx -= (dx / m) * f; d[b].vy -= (dy / m) * f;
  }
  for (const n of d) {
    if (n.sabit) { n.vx = 0; n.vy = 0; continue; }
    n.vx += (MERKEZ.x - n.x) * 0.003 * isi;
    n.vy += (MERKEZ.y - n.y) * 0.005 * isi;
    n.vx *= 0.8; n.vy *= 0.8;
    n.x = Math.min(W - 40, Math.max(40, n.x + n.vx));
    n.y = Math.min(H - 30, Math.max(30, n.y + n.vy));
  }
}

function kisalt(s: string, n: number) {
  return s.length > n ? `${s.slice(0, n - 1)}…` : s;
}

export default function AgGrafigi({ yayinlar, benimAdim, dil = 'tr' }: { yayinlar: Yayin[]; benimAdim: string; dil?: Dil }) {
  const t = METIN[dil];
  const ag = useMemo(() => agKur(yayinlar, benimAdim), [yayinlar, benimAdim]);
  const d = useRef(ag.dugumler);
  const [, ciz] = useState(0);
  const [uzerinde, setUzerinde] = useState<number | null>(null);
  const svg = useRef<SVGSVGElement>(null);
  const kalan = useRef(320);
  const kare = useRef<number | null>(null);
  const surukle = useRef<{ i: number; hareket: number } | null>(null);

  function calistir() {
    if (kare.current !== null) return;
    const dongu = () => {
      adim(d.current, ag.kenarlar, Math.max(0.15, kalan.current / 320));
      ciz((t) => t + 1);
      kalan.current--;
      kare.current = kalan.current > 0 ? requestAnimationFrame(dongu) : null;
    };
    kare.current = requestAnimationFrame(dongu);
  }

  useEffect(() => {
    d.current = ag.dugumler;
    kalan.current = 320;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      for (let i = 0; i < 320; i++) adim(d.current, ag.kenarlar, Math.max(0.15, (320 - i) / 320));
      ciz((t) => t + 1);
      return;
    }
    calistir();
    return () => {
      if (kare.current !== null) cancelAnimationFrame(kare.current);
      kare.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ag]);

  const komsular = useMemo(() => {
    const m = new Map<number, Set<number>>();
    for (const [a, b] of ag.kenarlar) {
      if (!m.has(a)) m.set(a, new Set());
      if (!m.has(b)) m.set(b, new Set());
      m.get(a)!.add(b);
      m.get(b)!.add(a);
    }
    return m;
  }, [ag]);

  function noktaya(e: React.PointerEvent) {
    const s = svg.current!;
    const p = s.createSVGPoint();
    p.x = e.clientX; p.y = e.clientY;
    return p.matrixTransform(s.getScreenCTM()!.inverse());
  }

  function bas(e: React.PointerEvent, i: number) {
    if (ag.dugumler[i].tur === 'ben') return;
    surukle.current = { i, hareket: 0 };
    svg.current?.setPointerCapture(e.pointerId);
  }
  function tasi(e: React.PointerEvent) {
    const s = surukle.current;
    if (!s) return;
    const p = noktaya(e);
    const n = d.current[s.i];
    s.hareket += Math.hypot(p.x - n.x, p.y - n.y);
    n.x = p.x; n.y = p.y; n.sabit = true;
    kalan.current = Math.max(kalan.current, 120);
    calistir();
    ciz((t) => t + 1);
  }
  function birak() {
    const s = surukle.current;
    if (!s) return;
    const n = d.current[s.i];
    n.sabit = false;
    if (s.hareket < 4 && n.tur === 'yayin') {
      document.getElementById(n.id.slice(2))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    surukle.current = null;
  }

  const dugumler = d.current;
  const aktif = uzerinde !== null ? new Set([uzerinde, ...(komsular.get(uzerinde) ?? [])]) : null;
  const kisiSayisi = dugumler.filter((n) => n.tur === 'kisi').length;
  const secili = uzerinde !== null ? dugumler[uzerinde] : null;

  return (
    <div className="ag" data-belir="">
      <svg
        ref={svg}
        viewBox={`0 0 ${W} ${H}`}
        className="ag-svg"
        role="img"
        aria-label={`${t.ortakYazarAgi}: ${kisiSayisi} ${t.agOrtakYazar}, ${yayinlar.length} ${t.agYayinSayi}`}
        onPointerMove={tasi}
        onPointerUp={birak}
        onPointerCancel={birak}
      >
        <defs>
          <pattern id="ag-izgara" width="40" height="40" patternUnits="userSpaceOnUse">
            <path d="M40 0H0V40" fill="none" stroke="#1B1B1D" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width={W} height={H} fill="url(#ag-izgara)" />
        <g>
          {ag.kenarlar.map(([a, b], i) => {
            const yanik = aktif ? aktif.has(a) && aktif.has(b) && (a === uzerinde || b === uzerinde) : false;
            return (
              <line
                key={i}
                x1={dugumler[a].x} y1={dugumler[a].y} x2={dugumler[b].x} y2={dugumler[b].y}
                className={`ag-kenar${yanik ? ' yanik' : ''}${aktif && !yanik ? ' sonuk' : ''}`}
              />
            );
          })}
        </g>
        {dugumler.map((n, i) => {
          const sonuk = aktif && !aktif.has(i) ? ' sonuk' : '';
          const ortak = {
            className: `ag-dugum ag-${n.tur}${sonuk}${uzerinde === i ? ' secili' : ''}`,
            onPointerEnter: () => setUzerinde(i),
            onPointerLeave: () => setUzerinde((u) => (u === i ? null : u)),
            onPointerDown: (e: React.PointerEvent) => bas(e, i),
            transform: `translate(${n.x.toFixed(1)} ${n.y.toFixed(1)})`,
          };
          if (n.tur === 'ben') {
            return (
              <g key={n.id} {...ortak}>
                <circle r="46" className="ag-halka" />
                <circle r="30" />
                <text y="6" textAnchor="middle" className="ag-ben-yazi">MYK</text>
                <text y="70" textAnchor="middle" className="ag-etiket">{benimAdim}</text>
              </g>
            );
          }
          if (n.tur === 'yayin') {
            return (
              <g key={n.id} {...ortak}>
                <rect x="-11" y="-11" width="22" height="22" />
                <text y="30" textAnchor="middle" className="ag-yil">{n.yil}</text>
              </g>
            );
          }
          const r = 9 + Math.min(n.sayi, 5) * 3;
          return (
            <g key={n.id} {...ortak}>
              <circle r={r} />
              <text y={r + 18} textAnchor="middle" className="ag-etiket">{kisalt(n.ad, 22)}</text>
            </g>
          );
        })}
      </svg>

      <div className="ag-bilgi" aria-live="polite">
        {secili ? (
          secili.tur === 'yayin' ? (
            <><span className="ust-etiket">{t.agYayin} · {secili.yil}</span><span className="ag-bilgi-ad">{secili.ad}</span><span className="soluk-koyu">{t.agYayinaGit}</span></>
          ) : secili.tur === 'kisi' ? (
            <><span className="ust-etiket">{t.agOrtak}</span><span className="ag-bilgi-ad">{secili.ad}</span><span className="soluk-koyu">{secili.sayi} {t.agOrtakYayin}</span></>
          ) : (
            <><span className="ust-etiket">{t.agMerkez}</span><span className="ag-bilgi-ad">{benimAdim}</span><span className="soluk-koyu">{yayinlar.length} {t.agYayinSayi} · {kisiSayisi} {t.agOrtakYazar}</span></>
          )
        ) : (
          <>
            <span className="ag-lejant"><i className="l-ben" /> {t.agBen}</span>
            <span className="ag-lejant"><i className="l-yayin" /> {t.agYayin}</span>
            <span className="ag-lejant"><i className="l-kisi" /> {t.agOrtak}</span>
            <span className="soluk-koyu">{t.agIpucu}</span>
          </>
        )}
      </div>
      {kisiSayisi === 0 && process.env.NODE_ENV === 'development' && (
        <p className="ag-not">Yalnızca geliştirmede görünür: yayınların &quot;Yazarlar&quot; alanına ortak yazarları virgülle ayırarak yazınca ağ kendiliğinden büyür.</p>
      )}
    </div>
  );
}
