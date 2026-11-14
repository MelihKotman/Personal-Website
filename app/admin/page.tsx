import type { Metadata } from 'next';
import { cookies, headers } from 'next/headers';
import { notFound } from 'next/navigation';
import { CEREZ, EN_KISA_PAROLA, oturumGecerliMi, parolaVarMi } from '@/lib/adminOturum';
import AdminGiris from './AdminGiris';
import AdminPanel from './AdminPanel';
import './admin.css';

export const metadata: Metadata = { title: 'Yönetim paneli', robots: { index: false, follow: false } };
export const dynamic = 'force-dynamic';

const YEREL = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/;

export default async function AdminSayfasi() {
  // Yayındaki sitede panel yoktur; yalnızca `npm run dev` ile ve yalnızca bu bilgisayardan açılır.
  if (process.env.NODE_ENV !== 'development') notFound();
  const host = (await headers()).get('host') ?? '';
  if (!YEREL.test(host)) notFound();

  if (!parolaVarMi()) return <AdminGiris kurulum enKisa={EN_KISA_PAROLA} />;
  if (!oturumGecerliMi((await cookies()).get(CEREZ)?.value)) return <AdminGiris kurulum={false} enKisa={EN_KISA_PAROLA} />;
  return <AdminPanel />;
}
