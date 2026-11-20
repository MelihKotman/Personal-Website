import type { Metadata } from 'next';
import HakkimdaSayfasi from '@/components/sayfalar/HakkimdaSayfasi';
import { alternatifler } from '@/lib/alternatif';

export const metadata: Metadata = { title: 'Hakkımda', alternates: alternatifler('/hakkimda', '/en/about', 'tr') };

export default function Sayfa() {
  return <HakkimdaSayfasi dil="tr" />;
}
