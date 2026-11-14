import { NextResponse } from 'next/server';
import { CEREZ, cerezAyarlari } from '@/lib/adminOturum';
import { yerelIstekMi } from '@/lib/yerelKoruma';

export const dynamic = 'force-dynamic';

export async function POST(istek: Request) {
  if (!yerelIstekMi(istek)) return new NextResponse('Bulunamadı', { status: 404 });
  const yanit = NextResponse.json({ tamam: true });
  yanit.cookies.set(CEREZ, '', cerezAyarlari(0));
  return yanit;
}
