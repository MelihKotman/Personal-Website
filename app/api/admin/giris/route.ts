import { NextResponse } from 'next/server';
import {
  CEREZ, OTURUM_SURESI, basariliDeneme, basarisizDeneme, cerezAyarlari, kilitKalan, oturumOlustur, parolaDogruMu, parolaVarMi,
} from '@/lib/adminOturum';
import { yerelIstekMi } from '@/lib/yerelKoruma';

export const dynamic = 'force-dynamic';

export async function POST(istek: Request) {
  if (!yerelIstekMi(istek)) return new NextResponse('Bulunamadı', { status: 404 });
  if (!parolaVarMi()) return NextResponse.json({ hata: 'Önce parola belirle.' }, { status: 409 });

  const kalan = kilitKalan();
  if (kalan > 0) return NextResponse.json({ hata: `Çok fazla yanlış deneme. ${kalan} saniye sonra tekrar dene.` }, { status: 429 });

  const govde = (await istek.json().catch(() => ({}))) as { parola?: unknown };
  const parola = typeof govde.parola === 'string' ? govde.parola : '';
  // Kaba kuvvete karşı her denemede küçük bir bekleme
  await new Promise((r) => setTimeout(r, 400));
  if (!parola || !parolaDogruMu(parola)) {
    basarisizDeneme();
    return NextResponse.json({ hata: 'Parola yanlış.' }, { status: 401 });
  }
  basariliDeneme();
  const yanit = NextResponse.json({ tamam: true });
  yanit.cookies.set(CEREZ, oturumOlustur(), cerezAyarlari(OTURUM_SURESI));
  return yanit;
}
