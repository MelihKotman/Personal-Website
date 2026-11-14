import type { Metadata } from 'next';
import ProjelerSayfasi from '@/components/sayfalar/ProjelerSayfasi';

export const metadata: Metadata = { title: 'Projeler', alternates: { languages: { en: '/en/projects' } } };

export default function Sayfa() {
  return <ProjelerSayfasi dil="tr" />;
}
