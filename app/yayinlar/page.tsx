import type { Metadata } from 'next';
import YayinlarSayfasi from '@/components/sayfalar/YayinlarSayfasi';
import { alternatifler } from '@/lib/alternatif';

export const metadata: Metadata = { title: 'Yayınlar', alternates: alternatifler('/yayinlar', '/en/publications', 'tr') };

export default function Sayfa() {
  return <YayinlarSayfasi dil="tr" />;
}
