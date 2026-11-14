import type { Metadata } from 'next';
import ProjelerSayfasi from '@/components/sayfalar/ProjelerSayfasi';

export const metadata: Metadata = { title: 'Projects', alternates: { languages: { tr: '/projeler' } } };

export default function Page() {
  return <ProjelerSayfasi dil="en" />;
}
