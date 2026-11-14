import { NextResponse } from 'next/server';
import { hepsiniOku, KOLEKSIYONLAR, yaz, type Koleksiyon } from '@/lib/icerik';

export const dynamic = 'force-dynamic';

// Yönetim paneli yalnızca kendi bilgisayarında (npm run dev) çalışır.
const yerelMi = () => process.env.NODE_ENV === 'development';

export async function GET() {
  if (!yerelMi()) return new NextResponse('Bulunamadı', { status: 404 });
  return NextResponse.json(hepsiniOku());
}

export async function PUT(istek: Request) {
  if (!yerelMi()) return new NextResponse('Bulunamadı', { status: 404 });
  const govde = (await istek.json()) as { koleksiyon?: string; veri?: unknown };
  if (!govde.koleksiyon || !KOLEKSIYONLAR.includes(govde.koleksiyon as Koleksiyon)) {
    return NextResponse.json({ hata: 'Geçersiz koleksiyon' }, { status: 400 });
  }
  const dizi = govde.koleksiyon !== 'site';
  if (dizi ? !Array.isArray(govde.veri) : typeof govde.veri !== 'object' || govde.veri === null) {
    return NextResponse.json({ hata: 'Geçersiz veri' }, { status: 400 });
  }
  yaz(govde.koleksiyon as Koleksiyon, govde.veri);
  return NextResponse.json({ tamam: true });
}
