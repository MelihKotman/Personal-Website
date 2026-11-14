import type { IkonTipi } from '@/lib/tipler';

/**
 * Bağlantı düğmelerindeki simge. `ozel` doluysa (ör. /ikonlar/github.svg)
 * o dosya kullanılır; boşsa aşağıdaki genel çizgi simgelerden biri.
 */
export default function Ikon({ tip, ozel, boyut = 22 }: { tip: IkonTipi; ozel?: string; boyut?: number }) {
  if (ozel) {
    return <img src={ozel} alt="" width={boyut} height={boyut} style={{ display: 'block', objectFit: 'contain' }} />;
  }
  const ortak = {
    width: boyut,
    height: boyut,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  };
  switch (tip) {
    case 'eposta':
      return (
        <svg {...ortak}>
          <rect x="2.5" y="5" width="19" height="14" />
          <path d="M3 6 L12 13 L21 6" />
        </svg>
      );
    case 'kod':
      return (
        <svg {...ortak}>
          <path d="M8 7 L3 12 L8 17" />
          <path d="M16 7 L21 12 L16 17" />
          <path d="M14 4 L10 20" />
        </svg>
      );
    case 'veri':
      return (
        <svg {...ortak}>
          <path d="M3 21 H21" />
          <rect x="5" y="13" width="3" height="8" />
          <rect x="10.5" y="8" width="3" height="13" />
          <rect x="16" y="3" width="3" height="18" />
        </svg>
      );
    case 'is':
      return (
        <svg {...ortak}>
          <rect x="3" y="7" width="18" height="13" />
          <path d="M9 7 V4 H15 V7" />
          <path d="M3 12 H21" />
        </svg>
      );
    case 'akademik':
      return (
        <svg {...ortak}>
          <path d="M2 9 L12 4 L22 9 L12 14 Z" />
          <path d="M6 11 V16 C6 17.5 9 19 12 19 C15 19 18 17.5 18 16 V11" />
        </svg>
      );
    default:
      return (
        <svg {...ortak}>
          <path d="M10 14 L14 10" />
          <path d="M9 7 L11 5 A4 4 0 0 1 19 13 L17 15" />
          <path d="M15 17 L13 19 A4 4 0 0 1 5 11 L7 9" />
        </svg>
      );
  }
}

export function OkIkonu({ renk = 'currentColor' }: { renk?: string }) {
  return (
    <svg className="ok" width="56" height="56" viewBox="0 0 56 56" fill="none" stroke={renk} strokeWidth="4" aria-hidden="true">
      <path d="M14 42 L42 14" />
      <path d="M20 14 H42 V36" />
    </svg>
  );
}
