// Yüklenen görsellerin gerçek boyutlarını dosya başlığından okur (PNG, JPEG, GIF, WebP, SVG).
// Böylece her görsel kendi oranıyla, kırpılmadan ve doğru çözünürlükte gösterilir.
import fs from 'node:fs';
import path from 'node:path';

export interface Boyut { g: number; y: number }

const onbellek = new Map<string, { zaman: number; boyut: Boyut | null }>();

function jpeg(b: Buffer): Boyut | null {
  let i = 2;
  let yon = 1;
  while (i < b.length - 9) {
    if (b[i] !== 0xff) { i++; continue; }
    const isaret = b[i + 1];
    const uzunluk = b.readUInt16BE(i + 2);
    // EXIF yönü (telefon fotoğrafları yan çekilmiş olabilir)
    if (isaret === 0xe1 && b.toString('ascii', i + 4, i + 8) === 'Exif') {
      const t = i + 10;
      const le = b.toString('ascii', t, t + 2) === 'II';
      const u16 = (o: number) => (le ? b.readUInt16LE(o) : b.readUInt16BE(o));
      const u32 = (o: number) => (le ? b.readUInt32LE(o) : b.readUInt32BE(o));
      const ifd = t + u32(t + 4);
      const sayi = u16(ifd);
      for (let k = 0; k < sayi; k++) {
        const e = ifd + 2 + k * 12;
        if (e + 10 > b.length) break;
        if (u16(e) === 0x0112) { yon = u16(e + 8); break; }
      }
    }
    if (isaret >= 0xc0 && isaret <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(isaret)) {
      const y = b.readUInt16BE(i + 5);
      const g = b.readUInt16BE(i + 7);
      return yon >= 5 && yon <= 8 ? { g: y, y: g } : { g, y };
    }
    i += 2 + uzunluk;
  }
  return null;
}

function webp(b: Buffer): Boyut | null {
  const tur = b.toString('ascii', 12, 16);
  if (tur === 'VP8 ') return { g: b.readUInt16LE(26) & 0x3fff, y: b.readUInt16LE(28) & 0x3fff };
  if (tur === 'VP8L') {
    const v = b.readUInt32LE(21);
    return { g: (v & 0x3fff) + 1, y: ((v >> 14) & 0x3fff) + 1 };
  }
  if (tur === 'VP8X') return { g: 1 + b.readUIntLE(24, 3), y: 1 + b.readUIntLE(27, 3) };
  return null;
}

function svg(b: Buffer): Boyut | null {
  const metin = b.toString('utf8', 0, Math.min(b.length, 4096));
  const vb = /viewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/i.exec(metin);
  if (vb) return { g: Math.round(Number(vb[1])), y: Math.round(Number(vb[2])) };
  const g = /\bwidth=["']([\d.]+)/i.exec(metin);
  const y = /\bheight=["']([\d.]+)/i.exec(metin);
  return g && y ? { g: Math.round(Number(g[1])), y: Math.round(Number(y[1])) } : null;
}

function coz(b: Buffer): Boyut | null {
  if (b.length < 30) return null;
  if (b.readUInt32BE(0) === 0x89504e47) return { g: b.readUInt32BE(16), y: b.readUInt32BE(20) };
  if (b[0] === 0xff && b[1] === 0xd8) return jpeg(b);
  if (b.toString('ascii', 0, 3) === 'GIF') return { g: b.readUInt16LE(6), y: b.readUInt16LE(8) };
  if (b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') return webp(b);
  if (/<svg/i.test(b.toString('utf8', 0, 1024))) return svg(b);
  return null;
}

/** "/uploads/x.png" gibi bir site yolunun boyutunu verir; okunamazsa null. */
export function gorselBoyutu(yol: string): Boyut | null {
  if (!yol || !yol.startsWith('/') || yol.includes('..')) return null;
  const dosya = path.join(process.cwd(), 'public', decodeURIComponent(yol.split('?')[0]));
  try {
    const zaman = fs.statSync(dosya).mtimeMs;
    const eski = onbellek.get(dosya);
    if (eski && eski.zaman === zaman) return eski.boyut;
    const boyut = coz(fs.readFileSync(dosya));
    const gecerli = boyut && boyut.g > 0 && boyut.y > 0 ? boyut : null;
    onbellek.set(dosya, { zaman, boyut: gecerli });
    return gecerli;
  } catch {
    return null;
  }
}
