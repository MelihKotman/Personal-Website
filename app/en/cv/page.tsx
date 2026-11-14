import type { Metadata } from 'next';
import CvSayfasi from '@/components/sayfalar/CvSayfasi';

export const metadata: Metadata = { title: 'CV', alternates: { languages: { tr: '/cv' } } };

export default function Page() {
  return <CvSayfasi dil="en" />;
}
