import Link from 'next/link';
import type { GorselTipi } from '@/lib/tipler';
import Gorsel from './Gorsel';

export default function Kart({
  href, ust, baslik, alt, gorsel, tip,
}: {
  href: string;
  ust: string;
  baslik: string;
  alt: string;
  gorsel: string;
  tip: GorselTipi;
}) {
  return (
    <Link className="kart" href={href}>
      <Gorsel gorsel={gorsel} tip={tip} />
      <span className="kart-metin">
        <span className="ust-etiket">{ust}</span>
        <span className="kart-baslik">{baslik}</span>
        <span className="soluk">{alt}</span>
      </span>
    </Link>
  );
}
