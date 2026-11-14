import type { Metadata } from 'next';
import YayinlarSayfasi from '@/components/sayfalar/YayinlarSayfasi';

export const metadata: Metadata = { title: 'Yayınlar', alternates: { languages: { en: '/en/publications' } } };

export default function Sayfa() {
  return <YayinlarSayfasi dil="tr" />;
}
