import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import VakaSayfasi from '@/components/sayfalar/VakaSayfasi';
import { yerellestir } from '@/lib/dil';
import { projeleriOku } from '@/lib/icerik';
import { vakaGorunur } from '@/lib/taslak';
import { alternatifler } from '@/lib/alternatif';

// Yalnızca yayına hazır vakalar önceden üretilir; diğerleri istek geldiğinde de notFound() ile 404 döner.
export function generateStaticParams() {
  return projeleriOku().filter(vakaGorunur).map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const p = projeleriOku().find((x) => x.id === id);
  if (!p || !vakaGorunur(p)) return {};
  const l = yerellestir(p, 'en');
  return { title: l.baslik.trim(), description: l.ozet, alternates: alternatifler(`/projeler/${id}`, `/en/projects/${id}`, 'en') };
}

export default async function Sayfa({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = projeleriOku().find((x) => x.id === id);
  if (!p || !vakaGorunur(p)) notFound();
  return <VakaSayfasi dil="en" proje={p} />;
}
