import Link from 'next/link';
import type { GorselTipi } from '@/lib/tipler';
import Gorsel, { type GorselBoyutu } from './Gorsel';
import { OkIkonu } from './Ikon';

export default function Kart({
  href, ust, baslik, alt, gorsel, tip, boyut,
}: {
  href: string;
  ust: string;
  baslik: string;
  alt: string;
  gorsel: string;
  tip: GorselTipi;
  boyut?: GorselBoyutu | null;
}) {
  return (
    <Link className="kart" href={href} data-belir="">
      <Gorsel gorsel={gorsel} tip={tip} boyut={boyut} alt={baslik} />
      <span className="kart-metin">
        <span className="ust-etiket">{ust}</span>
        <span className="kart-baslik">
          <span className="kart-baslik-metin">{baslik}</span>
          <span className="kart-ok" aria-hidden="true"><OkIkonu /></span>
        </span>
        <span className="soluk">{alt}</span>
      </span>
    </Link>
  );
}
