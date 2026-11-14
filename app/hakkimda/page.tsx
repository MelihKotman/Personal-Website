import type { Metadata } from 'next';
import HakkimdaSayfasi from '@/components/sayfalar/HakkimdaSayfasi';

export const metadata: Metadata = { title: 'Hakkımda', alternates: { languages: { en: '/en/about' } } };

export default function Sayfa() {
  return <HakkimdaSayfasi dil="tr" />;
}
