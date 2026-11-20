import type { Metadata } from 'next';
import CvSayfasi from '@/components/sayfalar/CvSayfasi';
import { alternatifler } from '@/lib/alternatif';

export const metadata: Metadata = { title: 'CV', alternates: alternatifler('/cv', '/en/cv', 'en') };

export default function Page() {
  return <CvSayfasi dil="en" />;
}
