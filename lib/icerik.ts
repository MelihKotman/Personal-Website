import fs from 'node:fs';
import path from 'node:path';
import type { CvVerisi, Icerik, Proje, Site, Yayin } from './tipler';

const KLASOR = path.join(process.cwd(), 'content');

export const KOLEKSIYONLAR = ['site', 'projeler', 'yayinlar', 'cv'] as const;
export type Koleksiyon = (typeof KOLEKSIYONLAR)[number];

function oku<T>(ad: Koleksiyon): T {
  return JSON.parse(fs.readFileSync(path.join(KLASOR, `${ad}.json`), 'utf8')) as T;
}

export const siteOku = () => oku<Site>('site');
export const projeleriOku = () => oku<Proje[]>('projeler');
export const yayinlariOku = () => oku<Yayin[]>('yayinlar');

export const cvOku = () => oku<CvVerisi>('cv');

export function hepsiniOku(): Icerik {
  return { site: siteOku(), projeler: projeleriOku(), yayinlar: yayinlariOku(), cv: cvOku() };
}

export function yaz(ad: Koleksiyon, veri: unknown) {
  const hedef = path.join(KLASOR, `${ad}.json`);
  const gecici = `${hedef}.tmp`;
  fs.writeFileSync(gecici, JSON.stringify(veri, null, 2) + '\n', 'utf8');
  fs.renameSync(gecici, hedef);
}
