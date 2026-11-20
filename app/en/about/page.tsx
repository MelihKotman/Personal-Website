import type { Metadata } from 'next';
import HakkimdaSayfasi from '@/components/sayfalar/HakkimdaSayfasi';
import { alternatifler } from '@/lib/alternatif';

export const metadata: Metadata = { title: 'About', alternates: alternatifler('/hakkimda', '/en/about', 'en') };

export default function Page() {
  return <HakkimdaSayfasi dil="en" />;
}
