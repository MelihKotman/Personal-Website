import type { Metadata } from 'next';
import YayinlarSayfasi from '@/components/sayfalar/YayinlarSayfasi';
import { alternatifler } from '@/lib/alternatif';

export const metadata: Metadata = { title: 'Publications', alternates: alternatifler('/yayinlar', '/en/publications', 'en') };

export default function Page() {
  return <YayinlarSayfasi dil="en" />;
}
