import type { Metadata } from 'next';
import YayinlarSayfasi from '@/components/sayfalar/YayinlarSayfasi';

export const metadata: Metadata = { title: 'Publications', alternates: { languages: { tr: '/yayinlar' } } };

export default function Page() {
  return <YayinlarSayfasi dil="en" />;
}
