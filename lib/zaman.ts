// Zaman çizelgesi tarihleri: "2026-09" ya da "2026" biçiminde saklanır, iki dilde düzgün yazılır.
import type { Dil } from './dil';
import type { Olay } from './tipler';

interface Tarih { yil: number; ay?: number }

export function tarihCoz(s?: string): Tarih | null {
  const m = /^(\d{4})(?:-(\d{1,2}))?$/.exec((s ?? '').trim());
  if (!m) return null;
  const ay = m[2] ? Number(m[2]) : undefined;
  return { yil: Number(m[1]), ay: ay && ay >= 1 && ay <= 12 ? ay : undefined };
}

const AYLAR: Record<Dil, string[]> = {
  tr: ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};
export const AY_ADLARI_TAM = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function tarihYaz(t: Tarih, dil: Dil) {
  return t.ay ? `${AYLAR[dil][t.ay - 1]} ${t.yil}` : String(t.yil);
}

/** "Eyl 2026 — Devam ediyor", "Eyl 2024 — Haz 2025", "2025" */
export function aralikYaz(o: Olay, dil: Dil): string {
  const bas = tarihCoz(o.baslangic);
  const bit = tarihCoz(o.bitis);
  const devam = dil === 'en' ? 'Present' : 'Devam ediyor';
  if (!bas) return o.devam ? devam : (o.tarih?.trim() ?? '');
  if (o.devam) return `${tarihYaz(bas, dil)} — ${devam}`;
  if (!bit || (bit.yil === bas.yil && bit.ay === bas.ay)) return tarihYaz(bas, dil);
  // Aynı yıl içinde: "Şub — Haz 2025"
  if (bit.yil === bas.yil && bas.ay && bit.ay) return `${AYLAR[dil][bas.ay - 1]} — ${tarihYaz(bit, dil)}`;
  return `${tarihYaz(bas, dil)} — ${tarihYaz(bit, dil)}`;
}

/** Görünüm için iki parça: başlangıç ve (varsa) bitiş/"Devam ediyor" */
export function aralikParcalari(o: Olay, dil: Dil): { bas: string; bit: string; devam: boolean } {
  const bas = tarihCoz(o.baslangic);
  const bit = tarihCoz(o.bitis);
  const devamYazi = dil === 'en' ? 'Present' : 'Devam ediyor';
  if (!bas) return { bas: o.devam ? '' : (o.tarih?.trim() ?? ''), bit: o.devam ? devamYazi : '', devam: !!o.devam };
  if (o.devam) return { bas: tarihYaz(bas, dil), bit: devamYazi, devam: true };
  if (!bit || (bit.yil === bas.yil && bit.ay === bas.ay)) return { bas: tarihYaz(bas, dil), bit: '', devam: false };
  return { bas: tarihYaz(bas, dil), bit: tarihYaz(bit, dil), devam: false };
}

/** Bitmiş ve ayı belli kayıtlar için süre: "1 yıl 3 ay" / "1 yr 3 mos" */
export function sureYaz(o: Olay, dil: Dil): string {
  const bas = tarihCoz(o.baslangic);
  const bit = tarihCoz(o.bitis);
  if (o.devam || !bas?.ay || !bit?.ay) return '';
  const ay = (bit.yil - bas.yil) * 12 + (bit.ay - bas.ay) + 1;
  if (ay < 1) return '';
  const y = Math.floor(ay / 12);
  const a = ay % 12;
  if (dil === 'en') return [y && `${y} yr${y > 1 ? 's' : ''}`, a && `${a} mo${a > 1 ? 's' : ''}`].filter(Boolean).join(' ');
  return [y && `${y} yıl`, a && `${a} ay`].filter(Boolean).join(' ');
}

const sira = (t: Tarih | null) => (t ? t.yil * 12 + (t.ay ?? 12) : -Infinity);

/** Devam edenler en üstte, sonra en yeniden en eskiye; tarihsizler en altta. Eşitlikte girilen sıra korunur. */
export function olaylariSirala<T extends Olay>(olaylar: T[]): T[] {
  return olaylar
    .map((o, i) => ({ o, i }))
    .sort((a, b) => {
      const d = Number(!!b.o.devam) - Number(!!a.o.devam);
      if (d) return d;
      const ka = Math.max(sira(tarihCoz(a.o.bitis)), sira(tarihCoz(a.o.baslangic)));
      const kb = Math.max(sira(tarihCoz(b.o.bitis)), sira(tarihCoz(b.o.baslangic)));
      return kb - ka || sira(tarihCoz(b.o.baslangic)) - sira(tarihCoz(a.o.baslangic)) || a.i - b.i;
    })
    .map(({ o }) => o);
}

/** Panelde gösterilecek uyarı */
export function olayUyarisi(o: Olay): string | null {
  const bas = tarihCoz(o.baslangic);
  const bit = tarihCoz(o.bitis);
  if (!bas && !o.devam) return o.tarih?.trim() ? `Eski tarih "${o.tarih}" — yeni tarih alanlarına taşı.` : 'Tarih eklenmemiş; sitede en alta düşer.';
  if (bas && bit && sira(bit) < sira(bas)) return 'Bitiş tarihi başlangıçtan önce.';
  return null;
}
