import type { Metadata } from 'next';
import ProjelerSayfasi from '@/components/sayfalar/ProjelerSayfasi';
import { alternatifler } from '@/lib/alternatif';

export const metadata: Metadata = { title: 'Projeler', alternates: alternatifler('/projeler', '/en/projects', 'tr') };

export default function Sayfa() {
  return <ProjelerSayfasi dil="tr" />;
}
