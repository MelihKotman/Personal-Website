import { NextResponse } from 'next/server';
import {
  CEREZ, OTURUM_SURESI, basarisizDeneme, cerezAyarlari, istekOturumu, kilitKalan, oturumOlustur, parolaBelirle, parolaDogruMu,
  parolaSorunu, parolaVarMi,
} from '@/lib/adminOturum';
import { yerelIstekMi } from '@/lib/yerelKoruma';

export const dynamic = 'force-dynamic';

/** İlk kurulumda parola belirler; sonrasında oturum + mevcut parola ile parolayı değiştirir. */
export async function POST(istek: Request) {
  if (!yerelIstekMi(istek)) return new NextResponse('Bulunamadı', { status: 404 });
  const govde = (await istek.json().catch(() => ({}))) as { mevcut?: unknown; yeni?: unknown };
  const yeni = typeof govde.yeni === 'string' ? govde.yeni : '';

  if (parolaVarMi()) {
    if (!istekOturumu(istek)) return NextResponse.json({ hata: 'Önce giriş yap.' }, { status: 401 });
    const kalan = kilitKalan();
    if (kalan > 0) return NextResponse.json({ hata: `Çok fazla yanlış deneme. ${kalan} saniye sonra tekrar dene.` }, { status: 429 });
    const mevcut = typeof govde.mevcut === 'string' ? govde.mevcut : '';
    if (!parolaDogruMu(mevcut)) {
      basarisizDeneme();
      return NextResponse.json({ hata: 'Mevcut parola yanlış.' }, { status: 401 });
    }
  }

  const sorun = parolaSorunu(yeni);
  if (sorun) return NextResponse.json({ hata: sorun }, { status: 400 });

  parolaBelirle(yeni); // gizli anahtar da yenilenir: eski oturumların hepsi düşer
  const yanit = NextResponse.json({ tamam: true });
  yanit.cookies.set(CEREZ, oturumOlustur(), cerezAyarlari(OTURUM_SURESI));
  return yanit;
}
