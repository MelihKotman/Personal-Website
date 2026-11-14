import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import AdminPanel from './AdminPanel';
import './admin.css';

export const metadata: Metadata = { title: 'Yönetim paneli', robots: { index: false, follow: false } };

export default function AdminSayfasi() {
  // Yayındaki sitede panel yoktur; yalnızca `npm run dev` ile açılır.
  if (process.env.NODE_ENV !== 'development') notFound();
  return <AdminPanel />;
}
