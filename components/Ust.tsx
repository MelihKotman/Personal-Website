import Link from 'next/link';

const SAYFALAR = [
  { href: '/', ad: 'Ana Sayfa' },
  { href: '/projeler', ad: 'Projeler' },
  { href: '/yayinlar', ad: 'Yayınlar' },
  { href: '/hakkimda', ad: 'Hakkımda' },
];

export default function Ust({ aktif, kisaltma, koyu = false }: { aktif: string; kisaltma: string; koyu?: boolean }) {
  return (
    <header className={`ust kap${koyu ? ' ust-koyu' : ''}`}>
      <Link href="/" className="logo">{kisaltma}</Link>
      <nav aria-label="Sayfalar">
        {SAYFALAR.map((s) => (
          <Link key={s.href} href={s.href} aria-current={aktif === s.href ? 'page' : undefined}>
            {s.ad}
          </Link>
        ))}
      </nav>
    </header>
  );
}
