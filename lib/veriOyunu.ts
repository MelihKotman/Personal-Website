// Ana sayfadaki terminal oyununun verisi ve küçük SQL motoru.

export type Deger = string | number;
export type Kayit = Record<string, Deger>;

export const GUNLER = ['Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt', 'Paz'];
export const ENERJI_KOLONLARI = ['gun', 'saat', 'sicaklik', 'nem', 'hafta_sonu', 'tuketim'] as const;
export const SAYISAL = ['saat', 'sicaklik', 'nem', 'hafta_sonu', 'tuketim'];

function r(i: number, k: number) {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
}
const yuvarla = (x: number, b = 2) => Math.round(x * 10 ** b) / 10 ** b;

/** Bir haftalık saatlik ev enerji tüketimi (7 × 24 = 168 satır) */
export const ENERJI: Kayit[] = (() => {
  const satirlar: Kayit[] = [];
  for (let g = 0; g < 7; g++) {
    const gunSicak = 8 + 6 * r(g, 1);
    for (let h = 0; h < 24; h++) {
      const i = g * 24 + h;
      const sicaklik = yuvarla(gunSicak + 6 * Math.sin(((h - 9) / 24) * 2 * Math.PI) + (r(i, 2) - 0.5) * 2, 1);
      const nem = Math.round(Math.min(95, Math.max(30, 75 - 1.8 * (sicaklik - 10) + (r(i, 3) - 0.5) * 10)));
      const hs = g >= 5 ? 1 : 0;
      const profil = 0.6 + 0.9 * Math.exp(-((h - 8) ** 2) / 4) + 1.6 * Math.exp(-((h - 19.5) ** 2) / 5);
      const tuketim = yuvarla(
        profil * (hs ? 0.9 : 1) + 0.09 * (16 - sicaklik) + hs * 0.35 * Math.exp(-((h - 13) ** 2) / 10) + (r(i, 4) - 0.5) * 0.25,
      );
      satirlar.push({ gun: GUNLER[g], saat: h, sicaklik, nem, hafta_sonu: hs, tuketim });
    }
  }
  return satirlar;
})();

/** IFF sınıflandırıcısının test kümesindeki karışıklık matrisi (satır: gerçek, sütun: tahmin) */
export const IFF_SINIFLAR = ['F-16', 'F-35', 'TB2', 'MiG-29', 'Su-57', 'Heron', 'Sivil'];
export const IFF_MATRIS = [
  [89, 0, 0, 1, 0, 0, 0],
  [0, 88, 0, 0, 2, 0, 0],
  [0, 0, 89, 0, 0, 1, 0],
  [2, 0, 0, 87, 1, 0, 0],
  [0, 4, 0, 1, 85, 0, 0],
  [0, 0, 2, 0, 0, 88, 0],
  [0, 0, 0, 0, 0, 0, 90],
];

export function ascii(s: string) {
  return s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFKD').replace(/[̀-ͯ]/g, '');
}

export function korelasyon(a: number[], b: number[]) {
  const n = a.length;
  const ma = a.reduce((x, y) => x + y, 0) / n;
  const mb = b.reduce((x, y) => x + y, 0) / n;
  let s = 0, sa = 0, sb = 0;
  for (let i = 0; i < n; i++) {
    s += (a[i] - ma) * (b[i] - mb);
    sa += (a[i] - ma) ** 2;
    sb += (b[i] - mb) ** 2;
  }
  return s / Math.sqrt(sa * sb);
}

export function korelasyonMatrisi() {
  const sutun = (k: string) => ENERJI.map((s) => s[k] as number);
  return SAYISAL.map((a) => SAYISAL.map((b) => yuvarla(korelasyon(sutun(a), sutun(b)))));
}

/* ---------------- Görevlerin doğru cevapları (veriden hesaplanır) ---------------- */

export function enYuksekSaat() {
  const top = new Array(24).fill(0);
  for (const s of ENERJI) top[s.saat as number] += s.tuketim as number;
  return top.indexOf(Math.max(...top));
}

export function enGucluIliski() {
  const m = korelasyonMatrisi();
  const t = SAYISAL.indexOf('tuketim');
  let en = 0, ad = '';
  SAYISAL.forEach((k, i) => {
    if (i !== t && Math.abs(m[t][i]) > en) { en = Math.abs(m[t][i]); ad = k; }
  });
  return ad;
}

export function enDusukRecall() {
  let en = 1, ad = '';
  IFF_MATRIS.forEach((satir, i) => {
    const rc = satir[i] / satir.reduce((x, y) => x + y, 0);
    if (rc < en) { en = rc; ad = IFF_SINIFLAR[i]; }
  });
  return ad;
}

/* ---------------- Küçük SQL motoru ---------------- */

export type OyunDili = 'tr' | 'en';
export interface SorguSonucu { kolonlar: string[]; satirlar: Deger[][] }

const TABLOLAR: Record<string, Kayit[]> = { enerji: ENERJI };
const KUME = ['count', 'avg', 'sum', 'min', 'max'];

/** İngilizce kolon ve tablo adları → iç (Türkçe) adlar */
const TAKMA: Record<string, string> = {
  energy: 'enerji', day: 'gun', hour: 'saat', temperature: 'sicaklik', temp: 'sicaklik',
  humidity: 'nem', weekend: 'hafta_sonu', consumption: 'tuketim',
};
/** İç adların İngilizce gösterimi */
export const EN_AD: Record<string, string> = {
  enerji: 'energy', gun: 'day', saat: 'hour', sicaklik: 'temperature', nem: 'humidity', hafta_sonu: 'weekend', tuketim: 'consumption',
};
const GUN_EN: Record<string, string> = { Pzt: 'Mon', Sal: 'Tue', Çar: 'Wed', Per: 'Thu', Cum: 'Fri', Cmt: 'Sat', Paz: 'Sun' };
const EN_GUN: Record<string, string> = Object.fromEntries(Object.entries(GUN_EN).map(([t, e]) => [ascii(e), t]));

/** Kullanıcının yazdığı adı iç ada çevirir: küçük harf, ASCII, boşluksuz, İngilizce takma adlar çözülmüş */
export function kimlik(s: string) {
  return ascii(s.trim()).replace(/\s+/g, '').replace(/[a-z_]+/g, (w) => TAKMA[w] ?? w);
}
export const adGoster = (ad: string, dil: OyunDili) => (dil === 'en' ? EN_AD[ad] ?? ad : ad);
const degerGoster = (kolon: string, v: Deger, dil: OyunDili) => (dil === 'en' && kolon === 'gun' ? GUN_EN[String(v)] ?? v : v);

function esitMi(a: Deger, b: Deger) {
  return typeof a === 'number' && typeof b === 'number' ? a === b : ascii(String(a)) === ascii(String(b));
}

interface Oge { kume?: string; kolon: string; ad: string; goster: string }

export function sqlCalistir(sorgu: string, dil: OyunDili = 'tr'): SorguSonucu {
  const L = (tr: string, en: string) => (dil === 'en' ? en : tr);
  const kolonlar = ENERJI_KOLONLARI.map((k) => adGoster(k, dil)).join(', ');
  const kolonKontrol = (k: string) => {
    if (!(ENERJI_KOLONLARI as readonly string[]).includes(k)) {
      throw new Error(L(`bilinmeyen kolon: ${k} (kolonlar: ${kolonlar})`, `unknown column: ${adGoster(k, dil)} (columns: ${kolonlar})`));
    }
  };
  const kosul = (ifade: string): ((k: Kayit) => boolean) => {
    const parcalar = ifade.split(/\s+and\s+/i).map((p) => {
      const m = /^\s*([^\s=<>!]+)\s*(=|!=|<>|>=|<=|>|<)\s*(.+?)\s*$/.exec(p);
      if (!m) throw new Error(L(`WHERE anlaşılmadı: ${p.trim()}`, `could not parse WHERE: ${p.trim()}`));
      const kol = kimlik(m[1]);
      kolonKontrol(kol);
      let ham = m[3].replace(/^['"]|['"]$/g, '');
      if (kol === 'gun' && EN_GUN[ascii(ham)]) ham = EN_GUN[ascii(ham)];
      const deger: Deger = /^-?\d+(\.\d+)?$/.test(ham) ? Number(ham) : ham;
      const op = m[2];
      return (k: Kayit) => {
        const v = k[kol];
        switch (op) {
          case '=': return esitMi(v, deger);
          case '!=': case '<>': return !esitMi(v, deger);
          case '>': return v > deger;
          case '<': return v < deger;
          case '>=': return v >= deger;
          default: return v <= deger;
        }
      };
    });
    return (k) => parcalar.every((f) => f(k));
  };

  const m = /^\s*select\s+(.+?)\s+from\s+(\S+?)(?:\s+where\s+(.+?))?(?:\s+group\s+by\s+(\S+?))?(?:\s+order\s+by\s+(.+?)(?:\s+(asc|desc))?)?(?:\s+limit\s+(\d+))?\s*;?\s*$/i.exec(sorgu);
  if (!m) {
    throw new Error(L(
      'sorgu anlaşılmadı. Biçim: SELECT … FROM enerji [WHERE …] [GROUP BY …] [ORDER BY … DESC] [LIMIT n]',
      'could not parse the query. Format: SELECT … FROM energy [WHERE …] [GROUP BY …] [ORDER BY … DESC] [LIMIT n]',
    ));
  }
  const [, secim, tabloAdi, where, grup, sira, yon, limit] = m;
  const tablo = TABLOLAR[kimlik(tabloAdi)];
  if (!tablo) throw new Error(L(`tablo yok: ${tabloAdi} (tablolar: enerji)`, `no such table: ${tabloAdi} (tables: energy)`));

  const ogeler: Oge[] = [];
  for (const parca of secim.split(',')) {
    const o = /^\s*(?:(\w+)\s*\(\s*(\*|[^\s()]+)\s*\)|(\*|[^\s()]+))(?:\s+as\s+(\S+))?\s*$/i.exec(parca);
    if (!o) throw new Error(L(`anlaşılmadı: ${parca.trim()}`, `could not parse: ${parca.trim()}`));
    if (o[1]) {
      const kume = o[1].toLowerCase();
      if (!KUME.includes(kume)) throw new Error(L(`bilinmeyen fonksiyon: ${o[1]} (kullanılabilir: ${KUME.join(', ')})`, `unknown function: ${o[1]} (available: ${KUME.join(', ')})`));
      const kolon = o[2] === '*' ? '*' : kimlik(o[2]);
      if (kolon !== '*') kolonKontrol(kolon);
      else if (kume !== 'count') throw new Error(L(`${kume}(*) olmaz; bir kolon ver`, `${kume}(*) is not allowed; give a column`));
      const ad = o[4] ? kimlik(o[4]) : `${kume}(${kolon})`;
      ogeler.push({ kume, kolon, ad, goster: o[4] ? o[4] : `${kume}(${kolon === '*' ? '*' : adGoster(kolon, dil)})` });
    } else if (o[3] === '*') {
      for (const k of ENERJI_KOLONLARI) ogeler.push({ kolon: k, ad: k, goster: adGoster(k, dil) });
    } else {
      const kolon = kimlik(o[3]);
      kolonKontrol(kolon);
      ogeler.push({ kolon, ad: o[4] ? kimlik(o[4]) : kolon, goster: o[4] ? o[4] : adGoster(kolon, dil) });
    }
  }

  const kayitlar = where ? tablo.filter(kosul(where)) : tablo;
  const grupKol = grup ? kimlik(grup) : '';
  if (grupKol) kolonKontrol(grupKol);
  const kumeVar = ogeler.some((o) => o.kume);

  let satirlar: Deger[][];
  if (grupKol || kumeVar) {
    const gruplar = new Map<string, Kayit[]>();
    for (const k of kayitlar) {
      const a = grupKol ? String(k[grupKol]) : '';
      if (!gruplar.has(a)) gruplar.set(a, []);
      gruplar.get(a)!.push(k);
    }
    if (!grupKol && gruplar.size === 0) gruplar.set('', []);
    satirlar = [...gruplar.values()].map((g) => ogeler.map((o) => {
      if (!o.kume) {
        if (o.kolon !== grupKol) {
          throw new Error(L(
            `${o.goster} GROUP BY'da yok; ya gruplayın ya da AVG/SUM gibi bir fonksiyonla kullanın`,
            `${o.goster} is not in GROUP BY; group by it or wrap it in a function like AVG/SUM`,
          ));
        }
        return g[0]?.[o.kolon] ?? '';
      }
      if (o.kume === 'count') return g.length;
      const d = g.map((k) => k[o.kolon]).filter((v): v is number => typeof v === 'number');
      if (d.length === 0) return o.kume === 'sum' ? 0 : '';
      if (o.kume === 'sum') return yuvarla(d.reduce((x, y) => x + y, 0));
      if (o.kume === 'avg') return yuvarla(d.reduce((x, y) => x + y, 0) / d.length);
      return o.kume === 'min' ? Math.min(...d) : Math.max(...d);
    }));
  } else {
    satirlar = kayitlar.map((k) => ogeler.map((o) => k[o.kolon]));
  }

  if (sira) {
    const hedef = kimlik(sira);
    let i = /^\d+$/.test(hedef) ? Number(hedef) - 1 : ogeler.findIndex((o) => o.ad === hedef || kimlik(o.goster) === hedef);
    if (i < 0) i = ogeler.findIndex((o) => !o.kume && o.kolon === hedef);
    if (i < 0 || i >= ogeler.length) throw new Error(L(`ORDER BY için seçilen kolonlardan birini ver: ${sira.trim()}`, `ORDER BY must use one of the selected columns: ${sira.trim()}`));
    const carpan = yon?.toLowerCase() === 'desc' ? -1 : 1;
    satirlar.sort((a, b) => (a[i] > b[i] ? 1 : a[i] < b[i] ? -1 : 0) * carpan);
  }
  if (limit) satirlar = satirlar.slice(0, Number(limit));
  return {
    kolonlar: ogeler.map((o) => o.goster),
    satirlar: satirlar.map((r) => r.map((v, i) => (ogeler[i].kume ? v : degerGoster(ogeler[i].kolon, v, dil)))),
  };
}

export function tabloMetni(s: SorguSonucu, dil: OyunDili = 'tr', enFazla = 12) {
  const gorunen = s.satirlar.slice(0, enFazla).map((r) => r.map(String));
  const genislik = s.kolonlar.map((k, i) => Math.max(k.length, ...gorunen.map((r) => r[i].length)));
  const satir = (h: string[]) => h.map((x, i) => x.padEnd(genislik[i])).join('  ');
  const cizgi = genislik.map((g) => '─'.repeat(g)).join('  ');
  const govde = [satir(s.kolonlar), cizgi, ...gorunen.map(satir)];
  const fazla = s.satirlar.length - enFazla;
  if (fazla > 0) govde.push(dil === 'en' ? `… ${fazla} more rows` : `… ${fazla} satır daha`);
  govde.push(dil === 'en' ? `(${s.satirlar.length} rows)` : `(${s.satirlar.length} satır)`);
  return govde.join('\n');
}

export function histogram(kolon: string, kutu = 12) {
  const d = ENERJI.map((s) => s[kolon] as number);
  const min = Math.min(...d), max = Math.max(...d);
  const w = (max - min) / kutu || 1;
  const sayilar = new Array(kutu).fill(0);
  for (const v of d) sayilar[Math.min(kutu - 1, Math.floor((v - min) / w))]++;
  return sayilar.map((sayi, i) => ({ bas: yuvarla(min + i * w), son: yuvarla(min + (i + 1) * w), sayi }));
}
