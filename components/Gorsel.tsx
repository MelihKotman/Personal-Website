import Image from 'next/image';
import type { GorselTipi } from '@/lib/tipler';

const V = { fill: 'var(--vurgu)', transition: 'fill .6s ease' };
const SIYAH = '#0B0B0C';
const ACIK = '#F2F2F2';

/** Kartlarda kullanılan yer tutucu çizimler. Gerçek görsel yüklenince bunun yerine o gösterilir. */
export function CizimGorsel({ tip }: { tip: GorselTipi }) {
  const kutu = { display: 'block', width: '100%', height: 'auto' } as const;
  switch (tip) {
    case 'enerji':
      return (
        <svg viewBox="0 0 400 260" aria-hidden="true" style={kutu}>
          <rect width="400" height="260" fill={SIYAH} />
          <g fill="#3A3A3A">
            <rect x="24" y="150" width="28" height="86" /><rect x="64" y="120" width="28" height="116" />
            <rect x="104" y="168" width="28" height="68" /><rect x="144" y="96" width="28" height="140" />
            <rect x="184" y="132" width="28" height="104" /><rect x="224" y="76" width="28" height="160" />
          </g>
          <g style={V}>
            <rect x="264" y="104" width="28" height="132" /><rect x="304" y="60" width="28" height="176" />
            <rect x="344" y="88" width="28" height="148" />
          </g>
          <polyline fill="none" stroke="#FFFFFF" strokeWidth="3" points="38,140 78,108 118,156 158,84 198,120 238,64 278,92 318,48 358,76" />
        </svg>
      );
    case 'radar':
      return (
        <svg viewBox="0 0 400 260" aria-hidden="true" style={kutu}>
          <rect width="400" height="260" fill={ACIK} />
          <g fill="none" stroke={SIYAH} strokeWidth="3">
            <circle cx="200" cy="130" r="36" /><circle cx="200" cy="130" r="72" /><circle cx="200" cy="130" r="108" />
            <line x1="60" y1="130" x2="340" y2="130" /><line x1="200" y1="10" x2="200" y2="250" />
          </g>
          <line x1="200" y1="130" x2="270" y2="48" stroke={SIYAH} strokeWidth="5" />
          <g style={{ ...V, stroke: SIYAH, strokeWidth: 2 }}>
            <rect x="252" y="70" width="16" height="16" /><rect x="132" y="168" width="16" height="16" />
            <rect x="270" y="174" width="16" height="16" />
          </g>
        </svg>
      );
    case 'gunes':
      return (
        <svg viewBox="0 0 400 260" aria-hidden="true" style={kutu}>
          <rect width="400" height="260" fill={ACIK} />
          <circle cx="200" cy="236" r="64" style={{ ...V, stroke: SIYAH, strokeWidth: 3 }} />
          <g stroke={SIYAH} strokeWidth="3">
            <line x1="200" y1="150" x2="200" y2="96" /><line x1="139" y1="175" x2="101" y2="137" />
            <line x1="261" y1="175" x2="299" y2="137" /><line x1="114" y1="236" x2="60" y2="236" />
            <line x1="286" y1="236" x2="340" y2="236" />
          </g>
          <path d="M24 236 C110 236 130 40 200 40 C270 40 290 236 376 236" fill="none" stroke={SIYAH} strokeWidth="3" strokeDasharray="8 8" />
        </svg>
      );
    case 'cip':
      return (
        <svg viewBox="0 0 400 260" aria-hidden="true" style={kutu}>
          <rect width="400" height="260" fill={SIYAH} />
          <g stroke="#BDBDBD" strokeWidth="3">
            {[150, 183, 217, 250].map((x) => (
              <g key={x}><line x1={x} y1="60" x2={x} y2="34" /><line x1={x} y1="200" x2={x} y2="226" /></g>
            ))}
            {[84, 115, 146, 177].map((y) => (
              <g key={y}><line x1="130" y1={y} x2="100" y2={y} /><line x1="270" y1={y} x2="300" y2={y} /></g>
            ))}
          </g>
          <rect x="130" y="60" width="140" height="140" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="166" y="96" width="68" height="68" style={V} />
        </svg>
      );
    case 'dagilim':
      return (
        <svg viewBox="0 0 400 260" aria-hidden="true" style={kutu}>
          <rect width="400" height="260" fill={ACIK} />
          <g fill={SIYAH}>
            {[[52, 206], [88, 184], [112, 202], [146, 158], [178, 172], [206, 132], [244, 144], [272, 104], [312, 112], [346, 78]].map(([x, y]) => (
              <circle key={x} cx={x} cy={y} r="7" />
            ))}
          </g>
          <line x1="30" y1="220" x2="370" y2="68" stroke={SIYAH} strokeWidth="2" />
          <line x1="30" y1="226" x2="370" y2="74" style={{ stroke: 'var(--vurgu)', transition: 'stroke .6s ease' }} strokeWidth="4" />
        </svg>
      );
    case 'rag':
      return (
        <svg viewBox="0 0 400 260" aria-hidden="true" style={kutu}>
          <rect width="400" height="260" fill={SIYAH} />
          <g fill="#FFFFFF">
            <rect x="40" y="48" width="72" height="44" /><rect x="40" y="108" width="72" height="44" />
            <rect x="40" y="168" width="72" height="44" />
          </g>
          <g fill="none" stroke="#9A9A9A" strokeWidth="3">
            <path d="M112 70 C170 70 170 130 220 130" /><path d="M112 130 H220" /><path d="M112 190 C170 190 170 130 220 130" />
            <path d="M284 130 H330" />
          </g>
          <circle cx="252" cy="130" r="32" fill="none" stroke="#FFFFFF" strokeWidth="3" />
          <rect x="330" y="110" width="40" height="40" style={V} />
        </svg>
      );
    case 'makale':
      return (
        <svg viewBox="0 0 400 260" aria-hidden="true" style={kutu}>
          <rect width="400" height="260" fill={ACIK} />
          <rect x="40" y="36" width="160" height="260" fill="#FFFFFF" stroke={SIYAH} strokeWidth="3" />
          <g fill={SIYAH}><rect x="60" y="62" width="110" height="10" /><rect x="60" y="80" width="80" height="10" /></g>
          <g fill="#BDBDBD">
            <rect x="60" y="112" width="120" height="6" /><rect x="60" y="126" width="120" height="6" />
            <rect x="60" y="140" width="96" height="6" /><rect x="60" y="168" width="120" height="6" />
            <rect x="60" y="182" width="120" height="6" /><rect x="60" y="196" width="72" height="6" />
          </g>
          <g stroke={SIYAH} strokeWidth="3" fill="none">
            <polyline points="230,190 270,146 306,164 336,96 368,64" /><line x1="230" y1="214" x2="370" y2="214" />
          </g>
          <g style={{ ...V, stroke: SIYAH, strokeWidth: 2 }}>
            <circle cx="270" cy="146" r="8" /><circle cx="306" cy="164" r="8" /><circle cx="336" cy="96" r="8" />
            <circle cx="368" cy="64" r="8" />
          </g>
        </svg>
      );
    case 'kitap':
    default:
      return (
        <svg viewBox="0 0 400 260" aria-hidden="true" style={kutu}>
          <rect width="400" height="260" fill={SIYAH} />
          <rect x="90" y="40" width="110" height="240" fill="#E6E6E6" />
          <rect x="200" y="40" width="110" height="240" fill="#FFFFFF" />
          <line x1="200" y1="40" x2="200" y2="260" stroke={SIYAH} strokeWidth="3" />
          <g fill="#BDBDBD">
            <rect x="108" y="72" width="74" height="6" /><rect x="108" y="88" width="74" height="6" />
            <rect x="108" y="104" width="50" height="6" /><rect x="108" y="136" width="74" height="6" />
            <rect x="108" y="152" width="74" height="6" /><rect x="218" y="136" width="74" height="6" />
            <rect x="218" y="152" width="74" height="6" /><rect x="218" y="168" width="50" height="6" />
          </g>
          <rect x="218" y="72" width="74" height="40" style={V} />
          <rect x="330" y="40" width="20" height="240" style={V} />
        </svg>
      );
  }
}

export interface GorselBoyutu { g: number; y: number }

const KART_ORANI = 400 / 260;

/**
 * Proje/yayın görseli.
 * - "kart": ana sayfadaki eşit boylu kartlar. Oran çerçeveye yakınsa doldurur; değilse görselin tamamını gösterir,
 *   kalan boşluğu aynı görselin bulanık hâliyle doldurur (kırpma yok).
 * - "dogal": görselin kendi oranı (projeler sayfası).
 * Next.js görseli ekrana ve piksel yoğunluğuna uygun boyutta, sıkıştırılmış olarak sunar.
 */
export default function Gorsel({
  gorsel, tip, boyut, mod = 'kart', sizes, alt = '',
}: {
  gorsel: string;
  tip: GorselTipi;
  boyut?: GorselBoyutu | null;
  mod?: 'kart' | 'dogal';
  sizes?: string;
  alt?: string;
}) {
  if (!gorsel) {
    return (
      <div className="gorsel-kutu">
        <div className="gorsel"><CizimGorsel tip={tip} /></div>
      </div>
    );
  }

  const oran = boyut ? boyut.g / boyut.y : KART_ORANI;
  const cerceve = mod === 'dogal' ? Math.min(Math.max(oran, 0.8), 2.6) : KART_ORANI;
  const doldur = Math.abs(oran / cerceve - 1) < 0.12; // oranlar yakınsa kırpma fark edilmez
  const svg = /\.svg($|\?)/i.test(gorsel);
  const ortak = {
    src: gorsel,
    alt,
    fill: true,
    sizes: sizes ?? (mod === 'dogal' ? '(max-width: 960px) 100vw, 480px' : '(max-width: 760px) 100vw, 400px'),
    quality: 90,
    unoptimized: svg,
  };

  return (
    <div className="gorsel-kutu">
      <div className={`gorsel gorsel-foto${doldur ? '' : ' sigdir'}`} style={{ aspectRatio: String(cerceve) }}>
        {!doldur && <Image {...ortak} alt="" aria-hidden sizes="64px" quality={75} className="gorsel-arka" />}
        <Image {...ortak} className="gorsel-on" style={{ objectFit: doldur ? 'cover' : 'contain' }} />
      </div>
    </div>
  );
}
