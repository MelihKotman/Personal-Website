import { kimlikleri, kimlikTemiz, kimlikEtiketi } from './kimlik';
import type { Yayin } from './tipler';

const TUR: Record<string, string> = {
  'Konferans bildirisi': 'inproceedings',
  'Kitap bölümü': 'incollection',
  'Dergi makalesi': 'article',
  Tez: 'mastersthesis',
  Poster: 'misc',
  Diğer: 'misc',
};

function ascii(s: string) {
  return s
    .toLocaleLowerCase('tr')
    .replace(/ı/g, 'i')
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]/g, '');
}

/** "A, B; C ve D" → ["A", "B", "C", "D"] */
export function yazarlariAyir(yazarlar: string): string[] {
  return yazarlar
    .split(/\s*(?:,|;|\s+ve\s+|\s+and\s+|&)\s*/i)
    .map((a) => a.trim())
    .filter(Boolean);
}

export function bibAnahtari(y: Yayin) {
  const yil = /\d{4}/.exec(y.yil)?.[0] ?? '';
  const ilk = y.baslik.split(/\s+/).map(ascii).find((w) => w.length > 3) ?? 'yayin';
  return `kotman${yil}${ilk}`;
}

function kimlikAlanlari(y: Yayin): [string, string][] {
  const alanlar: [string, string][] = [];
  const notlar: string[] = [];
  for (const k of kimlikleri(y)) {
    const d = kimlikTemiz(k);
    if (k.tur === 'doi') alanlar.push(['doi', d]);
    else if (k.tur === 'isbn') alanlar.push(['isbn', d]);
    else if (k.tur === 'issn') alanlar.push(['issn', d]);
    else if (k.tur === 'arxiv') alanlar.push(['eprint', d], ['archiveprefix', 'arXiv']);
    else if (k.tur === 'handle') alanlar.push(['url', `https://hdl.handle.net/${d}`]);
    else if (k.tur === 'url' && /^https?:\/\//i.test(d)) alanlar.push(['url', d]);
    else if (k.tur === 'pmid') notlar.push(`PMID: ${d}`);
    else if (k.tur === 'diger') notlar.push(kimlikEtiketi(k));
  }
  // Aynı alandan birden fazla olursa ilki kalır (BibTeX tekrar eden alanı kabul etmez)
  const tekil = alanlar.filter(([a], i) => alanlar.findIndex(([b]) => b === a) === i);
  if (notlar.length) tekil.push(['note', notlar.join('; ')]);
  return tekil;
}

export function bibtex(y: Yayin): string {
  const tur = TUR[y.tur] ?? 'misc';
  const yerAlani = { inproceedings: 'booktitle', incollection: 'booktitle', article: 'journal', mastersthesis: 'school' }[tur] ?? 'howpublished';
  const alanlar: [string, string][] = [
    ['title', `{${y.baslik}}`],
    ['author', yazarlariAyir(y.yazarlar).join(' and ')],
    [yerAlani, y.yer],
    ['publisher', y.yayinevi],
    ['year', y.yil],
    ...kimlikAlanlari(y),
    ['abstract', y.ozet ?? ''],
  ];
  const govde = alanlar
    .filter(([, v]) => v && v.trim() && v !== '{}')
    .map(([k, v]) => `  ${k.padEnd(9)} = {${v.trim()}}`)
    .join(',\n');
  return `@${tur}{${bibAnahtari(y)},\n${govde}\n}`;
}
