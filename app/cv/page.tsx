import type { Metadata } from 'next';
import CvSayfasi from '@/components/sayfalar/CvSayfasi';

export const metadata: Metadata = { title: 'CV', alternates: { languages: { en: '/en/cv' } } };

export default function Sayfa() {
  return <CvSayfasi dil="tr" />;
}
