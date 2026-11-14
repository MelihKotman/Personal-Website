import fs from 'node:fs';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { istekOturumu } from '@/lib/adminOturum';
import { yerelIstekMi } from '@/lib/yerelKoruma';

export const dynamic = 'force-dynamic';

const IZINLI = ['.png', '.jpg', '.jpeg', '.webp', '.gif', '.svg', '.pdf'];
const EN_BUYUK = 15 * 1024 * 1024; // 15 MB

export async function POST(istek: Request) {
  if (!yerelIstekMi(istek)) return new NextResponse('Bulunamadı', { status: 404 });
  if (!istekOturumu(istek)) return NextResponse.json({ hata: 'Oturum yok ya da süresi doldu' }, { status: 401 });

  const form = await istek.formData();
  const dosya = form.get('dosya');
  if (!(dosya instanceof File)) return NextResponse.json({ hata: 'Dosya yok' }, { status: 400 });

  if (dosya.size > EN_BUYUK) return NextResponse.json({ hata: 'Dosya 15 MB\'tan büyük olamaz' }, { status: 413 });

  const uzanti = path.extname(dosya.name).toLowerCase();
  if (!IZINLI.includes(uzanti)) {
    return NextResponse.json({ hata: `Bu dosya türü desteklenmiyor (${uzanti})` }, { status: 400 });
  }

  const temizAd = path
    .basename(dosya.name, uzanti)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/ı/g, 'i')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'dosya';
  const ad = `${temizAd}-${Date.now().toString(36)}${uzanti}`;
  const klasor = path.join(process.cwd(), 'public', 'uploads');
  fs.mkdirSync(klasor, { recursive: true });
  fs.writeFileSync(path.join(klasor, ad), Buffer.from(await dosya.arrayBuffer()));

  return NextResponse.json({ yol: `/uploads/${ad}` });
}
