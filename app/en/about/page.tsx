import type { Metadata } from 'next';
import HakkimdaSayfasi from '@/components/sayfalar/HakkimdaSayfasi';

export const metadata: Metadata = { title: 'About', alternates: { languages: { tr: '/hakkimda' } } };

export default function Page() {
  return <HakkimdaSayfasi dil="en" />;
}
