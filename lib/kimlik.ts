// Yayın tanımlayıcıları: DOI her zaman olmuyor; ISBN, ISSN, arXiv, Handle, PMID ya da düz bağlantı da olabilir.
import type { Kimlik, KimlikTuru, Yayin } from './tipler';

export const KIMLIK_TURLERI: { deger: KimlikTuru; ad: string; ornek: string }[] = [
  { deger: 'doi', ad: 'DOI', ornek: '10.1109/ACCESS.2026.1234567' },
  { deger: 'isbn', ad: 'ISBN', ornek: '978-605-12345-6-7' },
  { deger: 'issn', ad: 'ISSN / e-ISSN', ornek: '2148-3736' },
  { deger: 'arxiv', ad: 'arXiv', ornek: '2406.01234' },
  { deger: 'handle', ad: 'Handle (açık arşiv)', ornek: '11655/12345' },
  { deger: 'pmid', ad: 'PubMed (PMID)', ornek: '38123456' },
  { deger: 'url', ad: 'Bağlantı (URL)', ornek: 'https://…' },
  { deger: 'diger', ad: 'Diğer', ornek: 'Bildiri kitabı sayfa 120–128' },
];

/** Eski kayıtlarda tek bir `doi` alanı vardı; onu da listeye katar. */
export function kimlikleri(y: Pick<Yayin, 'doi' | 'kimlikler'>): Kimlik[] {
  const liste = (y.kimlikler ?? []).filter((k) => k.deger.trim());
  if (y.doi?.trim() && !liste.some((k) => k.tur === 'doi')) liste.unshift({ tur: 'doi', deger: y.doi });
  return liste;
}

export function kimlikTemiz(k: Kimlik): string {
  const d = k.deger.trim();
  switch (k.tur) {
    case 'doi': return d.replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
    case 'isbn': return d.replace(/^isbn(-1[03])?:?\s*/i, '');
    case 'issn': return d.replace(/^e?-?issn:?\s*/i, '').toUpperCase();
    case 'arxiv': return d.replace(/^https?:\/\/arxiv\.org\/(abs|pdf)\//i, '').replace(/^arxiv:\s*/i, '').replace(/\.pdf$/i, '');
    case 'handle': return d.replace(/^https?:\/\/hdl\.handle\.net\//i, '');
    case 'pmid': return d.replace(/^pmid:?\s*/i, '');
    default: return d;
  }
}

const guvenliUrl = (u: string) => (/^https?:\/\/[^\s]+$/i.test(u) ? u : '');
const rakamlar = (s: string) => s.replace(/[^0-9Xx]/g, '').toUpperCase();

export function kimlikBaglantisi(k: Kimlik): string {
  const d = kimlikTemiz(k);
  if (!d) return '';
  switch (k.tur) {
    case 'doi': return `https://doi.org/${d}`;
    case 'isbn': return `https://search.worldcat.org/search?q=bn:${rakamlar(d)}`;
    case 'issn': return `https://portal.issn.org/resource/ISSN/${d}`;
    case 'arxiv': return `https://arxiv.org/abs/${d}`;
    case 'handle': return `https://hdl.handle.net/${d}`;
    case 'pmid': return `https://pubmed.ncbi.nlm.nih.gov/${rakamlar(d)}/`;
    default: return guvenliUrl(d); // yalnızca http(s): javascript: gibi bağlantılar asla oluşmaz
  }
}

export function kimlikEtiketi(k: Kimlik): string {
  const d = kimlikTemiz(k);
  switch (k.tur) {
    case 'doi': return `doi:${d}`;
    case 'isbn': return `ISBN ${d}`;
    case 'issn': return `ISSN ${d}`;
    case 'arxiv': return `arXiv:${d}`;
    case 'handle': return `hdl:${d}`;
    case 'pmid': return `PMID ${d}`;
    case 'url': return d.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
    default: return k.etiket?.trim() ? `${k.etiket.trim()}: ${d}` : d;
  }
}

function isbnGecerli(s: string) {
  const r = rakamlar(s);
  if (r.length === 10) {
    let t = 0;
    for (let i = 0; i < 10; i++) t += (r[i] === 'X' ? 10 : Number(r[i])) * (10 - i);
    return /^\d{9}[\dX]$/.test(r) && t % 11 === 0;
  }
  if (r.length === 13 && /^\d+$/.test(r)) {
    let t = 0;
    for (let i = 0; i < 13; i++) t += Number(r[i]) * (i % 2 ? 3 : 1);
    return t % 10 === 0;
  }
  return false;
}

function issnGecerli(s: string) {
  const r = rakamlar(s);
  if (!/^\d{7}[\dX]$/.test(r)) return false;
  let t = 0;
  for (let i = 0; i < 7; i++) t += Number(r[i]) * (8 - i);
  const k = (11 - (t % 11)) % 11;
  return (k === 10 ? 'X' : String(k)) === r[7];
}

/** Sorun varsa kısa bir uyarı döndürür; yoksa null. Kaydetmeyi engellemez. */
export function kimlikUyarisi(k: Kimlik): string | null {
  const d = kimlikTemiz(k);
  if (!d) return null;
  switch (k.tur) {
    case 'doi': return /^10\.\d{4,9}\/\S+$/.test(d) ? null : 'DOI "10." ile başlar ve içinde "/" vardır, örn. 10.1109/XXX.2026.12345';
    case 'isbn': return isbnGecerli(d) ? null : 'ISBN geçersiz görünüyor (10 ya da 13 hane; son hane kontrol hanesi tutmuyor)';
    case 'issn': return issnGecerli(d) ? null : 'ISSN geçersiz görünüyor (1234-567X biçiminde 8 hane)';
    case 'arxiv': return /^(\d{4}\.\d{4,5}|[a-z-]+(\.[A-Z]{2})?\/\d{7})(v\d+)?$/.test(d) ? null : 'arXiv numarası 2406.01234 biçiminde olur';
    case 'pmid': return /^\d{1,9}$/.test(d) ? null : 'PMID yalnızca rakamdan oluşur';
    case 'url': return guvenliUrl(d) ? null : 'Bağlantı http:// ya da https:// ile başlamalı';
    default: return null;
  }
}
