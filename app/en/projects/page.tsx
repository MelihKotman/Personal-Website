import type { Metadata } from 'next';
import ProjelerSayfasi from '@/components/sayfalar/ProjelerSayfasi';
import { alternatifler } from '@/lib/alternatif';

export const metadata: Metadata = { title: 'Projects', alternates: alternatifler('/projeler', '/en/projects', 'en') };

export default function Page() {
  return <ProjelerSayfasi dil="en" />;
}
