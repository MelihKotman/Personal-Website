import { NextResponse } from 'next/server';
import { hepsiniOku, KOLEKSIYONLAR, yaz, type Koleksiyon } from '@/lib/icerik';
import { istekOturumu } from '@/lib/adminOturum';
import { yerelIstekMi } from '@/lib/yerelKoruma';

export const dynamic = 'force-dynamic';

// Yönetim paneli yalnızca kendi bilgisayarında (npm run dev) çalışır.
export async function GET(istek: Request) {
  if (!yerelIstekMi(istek)) return new NextResponse('Bulunamadı', { status: 404 });
  if (!istekOturumu(istek)) return NextResponse.json({ hata: 'Oturum yok ya da süresi doldu' }, { status: 401 });
  return NextResponse.json(hepsiniOku());
}

export async function PUT(istek: Request) {
  if (!yerelIstekMi(istek)) return new NextResponse('Bulunamadı', { status: 404 });
  if (!istekOturumu(istek)) return NextResponse.json({ hata: 'Oturum yok ya da süresi doldu' }, { status: 401 });
  if (!istek.headers.get('content-type')?.includes('application/json')) {
    return NextResponse.json({ hata: 'JSON bekleniyor' }, { status: 415 });
  }
  const govde = (await istek.json()) as { koleksiyon?: string; veri?: unknown };
  if (!govde.koleksiyon || !KOLEKSIYONLAR.includes(govde.koleksiyon as Koleksiyon)) {
    return NextResponse.json({ hata: 'Geçersiz koleksiyon' }, { status: 400 });
  }
  const dizi = govde.koleksiyon !== 'site' && govde.koleksiyon !== 'cv';
  if (dizi ? !Array.isArray(govde.veri) : typeof govde.veri !== 'object' || govde.veri === null) {
    return NextResponse.json({ hata: 'Geçersiz veri' }, { status: 400 });
  }
  yaz(govde.koleksiyon as Koleksiyon, govde.veri);
  return NextResponse.json({ tamam: true });
}
