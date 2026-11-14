// Yönetim paneli parolası ve oturumu.
// Parolanın kendisi hiçbir yerde saklanmaz; yalnızca scrypt özeti `.admin/parola.json` dosyasına yazılır.
// Bu klasör .gitignore'dadır: GitHub'a ve Vercel'e asla gitmez.
// Parolayı unutursan `.admin/parola.json` dosyasını sil; panel yeni parola belirlemeni ister.

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

export const CEREZ = 'mk_admin';
export const OTURUM_SURESI = 8 * 60 * 60; // saniye
export const EN_KISA_PAROLA = 10;

const KLASOR = path.join(process.cwd(), '.admin');
const DOSYA = path.join(KLASOR, 'parola.json');
const SCRYPT = { N: 2 ** 15, r: 8, p: 1, maxmem: 64 * 1024 * 1024 };

interface Kayit {
  tuz: string;
  ozet: string;
  gizli: string; // oturum imzası için
  surum: number;
}

function oku(): Kayit | null {
  try {
    return JSON.parse(fs.readFileSync(DOSYA, 'utf8')) as Kayit;
  } catch {
    return null;
  }
}

export const parolaVarMi = () => oku() !== null;

function ozetle(parola: string, tuz: string) {
  return crypto.scryptSync(parola.normalize('NFC'), Buffer.from(tuz, 'hex'), 64, SCRYPT).toString('hex');
}

export function parolaSorunu(parola: string): string | null {
  if (parola.length < EN_KISA_PAROLA) return `Parola en az ${EN_KISA_PAROLA} karakter olmalı.`;
  if (parola.length > 200) return 'Parola çok uzun.';
  if (/^(.)\1+$/.test(parola) || /^(0123456789|1234567890|parola|password)/i.test(parola)) return 'Bu parola çok kolay tahmin edilir.';
  return null;
}

export function parolaBelirle(parola: string) {
  const tuz = crypto.randomBytes(16).toString('hex');
  const kayit: Kayit = { tuz, ozet: ozetle(parola, tuz), gizli: crypto.randomBytes(32).toString('hex'), surum: 1 };
  fs.mkdirSync(KLASOR, { recursive: true, mode: 0o700 });
  fs.writeFileSync(DOSYA, JSON.stringify(kayit, null, 2), { mode: 0o600 });
}

export function parolaDogruMu(parola: string): boolean {
  const k = oku();
  if (!k) return false;
  const beklenen = Buffer.from(k.ozet, 'hex');
  const gelen = Buffer.from(ozetle(parola, k.tuz), 'hex');
  return beklenen.length === gelen.length && crypto.timingSafeEqual(beklenen, gelen);
}

function imzala(veri: string, gizli: string) {
  return crypto.createHmac('sha256', gizli).update(veri).digest('base64url');
}

/** "bitiş.rastgele.imza" biçiminde bir oturum belirteci üretir. */
export function oturumOlustur(): string {
  const k = oku();
  if (!k) throw new Error('Parola belirlenmemiş');
  const veri = `${Math.floor(Date.now() / 1000) + OTURUM_SURESI}.${crypto.randomBytes(12).toString('base64url')}`;
  return `${veri}.${imzala(veri, k.gizli)}`;
}

export function oturumGecerliMi(belirtec: string | undefined | null): boolean {
  const k = oku();
  if (!k || !belirtec) return false;
  const parca = belirtec.split('.');
  if (parca.length !== 3) return false;
  const veri = `${parca[0]}.${parca[1]}`;
  const beklenen = Buffer.from(imzala(veri, k.gizli));
  const gelen = Buffer.from(parca[2]);
  if (beklenen.length !== gelen.length || !crypto.timingSafeEqual(beklenen, gelen)) return false;
  return Number(parca[0]) > Math.floor(Date.now() / 1000);
}

/** İstekteki çerezden oturumu okur. */
export function istekOturumu(istek: Request): boolean {
  const cerez = istek.headers.get('cookie') ?? '';
  const m = cerez.split(/;\s*/).find((c) => c.startsWith(`${CEREZ}=`));
  return oturumGecerliMi(m ? decodeURIComponent(m.slice(CEREZ.length + 1)) : null);
}

/* ---------- Yanlış parola denemelerini yavaşlatma ---------- */

const deneme = { sayi: 0, kilitBitis: 0 };

/** Kilitliyse kalan saniyeyi döndürür. */
export function kilitKalan(): number {
  return Math.max(0, Math.ceil((deneme.kilitBitis - Date.now()) / 1000));
}

export function basarisizDeneme() {
  deneme.sayi++;
  // 5 yanlıştan sonra 1 dk, sonra her yanlışta süre ikiye katlanır (en fazla 1 saat)
  if (deneme.sayi >= 5) deneme.kilitBitis = Date.now() + Math.min(60 * 2 ** (deneme.sayi - 5), 3600) * 1000;
}

export function basariliDeneme() {
  deneme.sayi = 0;
  deneme.kilitBitis = 0;
}

export function cerezAyarlari(maxAge: number) {
  return { httpOnly: true, sameSite: 'strict' as const, secure: false, path: '/', maxAge };
}
