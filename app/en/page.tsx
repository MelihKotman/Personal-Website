import type { Metadata } from 'next';
import AnaSayfa from '@/components/sayfalar/AnaSayfa';
import { yerellestir } from '@/lib/dil';
import { siteOku } from '@/lib/icerik';

export function generateMetadata(): Metadata {
  const site = yerellestir(siteOku(), 'en');
  return { title: { absolute: site.ad }, description: site.kisaca, alternates: { languages: { tr: '/' } } };
}

export default function Page() {
  return <AnaSayfa dil="en" />;
}
