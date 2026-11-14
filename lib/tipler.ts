export type GorselTipi =
  | 'enerji'
  | 'radar'
  | 'gunes'
  | 'cip'
  | 'dagilim'
  | 'rag'
  | 'makale'
  | 'kitap';

export const GORSEL_TIPLERI: { deger: GorselTipi; ad: string }[] = [
  { deger: 'enerji', ad: 'Çubuk grafik ve eğri' },
  { deger: 'radar', ad: 'Radar' },
  { deger: 'gunes', ad: 'Güneş' },
  { deger: 'cip', ad: 'Çip' },
  { deger: 'dagilim', ad: 'Dağılım ve doğru' },
  { deger: 'rag', ad: 'Belgeler ve model' },
  { deger: 'makale', ad: 'Makale sayfası' },
  { deger: 'kitap', ad: 'Açık kitap' },
];

export type IkonTipi = 'eposta' | 'kod' | 'veri' | 'is' | 'akademik' | 'baglanti';

export const IKON_TIPLERI: { deger: IkonTipi; ad: string }[] = [
  { deger: 'eposta', ad: 'Zarf (e-posta)' },
  { deger: 'kod', ad: 'Kod parantezi' },
  { deger: 'veri', ad: 'Çubuk grafik' },
  { deger: 'is', ad: 'Çanta' },
  { deger: 'akademik', ad: 'Kep' },
  { deger: 'baglanti', ad: 'Zincir' },
];

export const YAYIN_TURLERI = [
  'Konferans bildirisi',
  'Kitap bölümü',
  'Dergi makalesi',
  'Poster',
  'Tez',
  'Diğer',
];

export interface Proje {
  id: string;
  baslik: string;
  kategori: string;
  ozet: string;
  aciklama: string;
  teknolojiler: string[];
  github: string;
  demo: string;
  gorsel: string;
  gorselTipi: GorselTipi;
  anaSayfada: boolean;
}

export interface Yayin {
  id: string;
  tur: string;
  baslik: string;
  yazarlar: string;
  yer: string;
  yayinevi: string;
  yil: string;
  doi: string;
  pdf: string;
  gorsel: string;
  gorselTipi: GorselTipi;
  anaSayfada: boolean;
}

export interface Baglanti {
  ad: string;
  url: string;
  ikon: IkonTipi;
  ozelIkon: string;
}

export interface AkademikProfil {
  ad: string;
  url: string;
  aciklama: string;
}

export interface AracGrubu {
  baslik: string;
  icerik: string;
}

export interface Site {
  ad: string;
  kisaltma: string;
  unvan: string;
  kurum: string;
  kisaca: string;
  hakkimda: string[];
  egitim: { bolum: string; okul: string; donem: string };
  ilgiAlanlari: string[];
  uygulamaAlanlari: string[];
  araclar: AracGrubu[];
  ozgecmis: string;
  portre: string;
  github: { kullanici: string; url: string };
  kaggle: { kullanici: string; url: string };
  baglantilar: Baglanti[];
  akademikProfiller: AkademikProfil[];
}

export interface Icerik {
  site: Site;
  projeler: Proje[];
  yayinlar: Yayin[];
}

export function doiBaglantisi(doi: string): string {
  const temiz = doi.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
  return temiz ? `https://doi.org/${temiz}` : '';
}

export function doiMetni(doi: string): string {
  return doi.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
}
