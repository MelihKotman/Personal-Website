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

export type ProjeDurumu = 'devam' | 'tamam';

export interface Proje {
  id: string;
  baslik: string;
  kategori: string;
  ozet: string;
  aciklama: string;
  teknolojiler: string[];
  github: string;
  demo: string;
  anaSayfada: boolean;
  /** 'devam' ise "Devam eden projeler" bölümünde görünür; boşsa tamamlanmış sayılır */
  durum?: ProjeDurumu;
  /** Yalnızca devam edenler için: şu an hangi aşamada, örn. "Faz 2: RAG notebook'ları" */
  asama?: string;
  en?: { baslik?: string; kategori?: string; ozet?: string; aciklama?: string; asama?: string };
  /** İsteğe bağlı vaka çalışması sayfası (/projeler/<id>); hazır olana dek yalnızca yerelde görünür */
  vaka?: VakaCalismasi;
}

export interface VakaSonuc {
  /** Metrik adı, örn. "RMSE (W/m²)" */
  etiket: string;
  /** Büyük görünen değer, örn. "%12 daha düşük" */
  deger: string;
  /** Neye göre, hangi koşulda */
  not?: string;
}

/** Tekrar üretilebilirlik bloğu: bir okuyucu sonucu kendi makinesinde yeniden elde edebilmeli */
export interface VakaTekrar {
  /** Python sürümü, GPU/CPU, ana kütüphane sürümleri */
  ortam: string;
  /** Veri nereden indirilir, lisans ve sürüm */
  veriKaynagi: string;
  /** Satır satır çalıştırılacak komutlar */
  komutlar: string;
  /** Tahmini çalışma süresi ve donanım, örn. "~25 dk, M2 CPU" */
  sure?: string;
}

/** Bir projenin "problem → veri → yöntem → sonuç" anlatısı. Alanlar boşsa o bölüm görünmez. */
export interface VakaCalismasi {
  /** true iken sayfa yalnızca yerelde (npm run dev) görünür */
  taslak: boolean;
  problem: string;
  veri: string;
  yontem: string;
  sonuclar: VakaSonuc[];
  /** Standart yaklaşımdan farkı */
  farkli: string;
  /** Dürüstçe: sınırlar ve açık sorular */
  sinirlar: string;
  /** Sonucu başkasının tekrar üretebilmesi için gerekenler */
  tekrar?: VakaTekrar;
  /** yayinlar.json içindeki ilgili yayının kimliği */
  yayinId?: string;
  /** /public altındaki kısa ekran kaydı, örn. /videolar/homevolt.mp4 */
  video?: string;
  en?: { problem?: string; veri?: string; yontem?: string; farkli?: string; sinirlar?: string; tekrar?: { ortam?: string; veriKaynagi?: string; sure?: string } };
}

export type KimlikTuru = 'doi' | 'isbn' | 'issn' | 'arxiv' | 'handle' | 'pmid' | 'url' | 'diger';

/** Yayın tanımlayıcısı (DOI, ISBN, ISSN, arXiv…) */
export interface Kimlik {
  tur: KimlikTuru;
  deger: string;
  /** Yalnızca "Diğer" için: örn. "Bildiri kitabı" */
  etiket?: string;
}

export interface Yayin {
  id: string;
  tur: string;
  baslik: string;
  yazarlar: string;
  yer: string;
  yayinevi: string;
  yil: string;
  /** Eski kayıtlarla uyum için; yeni kayıtlarda `kimlikler` kullanılır */
  doi: string;
  kimlikler?: Kimlik[];
  pdf: string;
  /** Yayın sayfasında görünen kısa tanıtım */
  ozet?: string;
  en?: { baslik?: string; yer?: string; yayinevi?: string; ozet?: string };
  anaSayfada: boolean;
}

export interface Baglanti {
  ad: string;
  /** İngilizce sürümde düğme yazısı */
  adEn?: string;
  url: string;
  ikon: IkonTipi;
  ozelIkon: string;
}

export interface AkademikProfil {
  ad: string;
  url: string;
  aciklama: string;
  /** Platformun resmî logosu (yüklenen SVG/PNG yolu); boşsa genel kep simgesi görünür */
  ozelIkon?: string;
}

export interface AracGrubu {
  baslik: string;
  icerik: string;
}

export type OlayTuru = 'egitim' | 'deneyim' | 'topluluk' | 'proje' | 'yayin' | 'yarisma' | 'odul';
export const OLAY_TURLERI: { deger: OlayTuru; tr: string; en: string }[] = [
  { deger: 'egitim', tr: 'Eğitim', en: 'Education' },
  { deger: 'deneyim', tr: 'Deneyim', en: 'Experience' },
  { deger: 'topluluk', tr: 'Topluluk', en: 'Community' },
  { deger: 'proje', tr: 'Proje', en: 'Project' },
  { deger: 'yayin', tr: 'Yayın', en: 'Publication' },
  { deger: 'yarisma', tr: 'Yarışma', en: 'Competition' },
  { deger: 'odul', tr: 'Ödül', en: 'Award' },
];

export interface Olay {
  tur: OlayTuru;
  /** Pozisyon, derece ya da başlık: "Araştırmacı Öğrenci", "Lisans, Bilgisayar Mühendisliği" */
  baslik: string;
  /** Kurum, şirket, etkinlik ya da konferans */
  kurum?: string;
  /** Şehir ya da "Uzaktan" */
  konum?: string;
  /** "2026-09" ya da yalnızca yıl "2026" */
  baslangic?: string;
  /** "2027-06" ya da "2027"; boşsa tek tarihli bir olaydır */
  bitis?: string;
  devam?: boolean;
  aciklama: string;
  etiketler?: string[];
  /** http(s) bağlantısı, isteğe bağlı */
  baglanti?: string;
  /** Eski serbest metin tarih alanı (yeni kayıtlarda kullanılmaz) */
  tarih?: string;
  en?: { baslik?: string; kurum?: string; konum?: string; aciklama?: string };
}

export interface SiteCevirisi {
  unvan?: string;
  kurum?: string;
  durum?: string;
  kisaca?: string;
  hakkimda?: string[];
  egitim?: { bolum?: string; okul?: string; donem?: string };
  ilgiAlanlari?: string[];
  uygulamaAlanlari?: string[];
  araclar?: AracGrubu[];
  /** İngilizce özgeçmiş PDF yolu; boşsa Türkçe özgeçmiş kullanılır */
  ozgecmis?: string;
}

export interface Site {
  ad: string;
  kisaltma: string;
  unvan: string;
  kurum: string;
  /** Üst menüdeki durum rozeti, örn. "Staj fırsatlarına açık". Boşsa görünmez. */
  durum?: string;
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
  zamanCizelgesi?: Olay[];
  en?: SiteCevirisi;
}

export interface Icerik {
  site: Site;
  projeler: Proje[];
  yayinlar: Yayin[];
  cv: CvVerisi;
}

export function doiBaglantisi(doi: string): string {
  const temiz = doi.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
  return temiz ? `https://doi.org/${temiz}` : '';
}

export function doiMetni(doi: string): string {
  return doi.trim().replace(/^https?:\/\/(dx\.)?doi\.org\//i, '').replace(/^doi:\s*/i, '');
}

/** content/cv.json: CV'nin güncel kaynağı (CV artık siteden alınır; LaTeX sürümü eski hâliyle arşivde kalır). */
export interface CvAnahtarDeger { ad: string; deger: string }
export interface CvDili {
  unvan: string;
  ozet: string;
  bolumler: { ozet: string; egitim: string; deneyim: string; proje: string; yayin: string; yetkinlik: string; diger: string };
  egitim: { kurum: string; donem: string; aciklama: string }[];
  deneyim: { baslik: string; kurum: string; donem: string; maddeler: string[] }[];
  proje: { ad: string; teknolojiler: string; maddeler: string[] }[];
  yayin: { yazarlar: string; baslik: string; yer: string; kimlik: { etiket: string; deger: string; url?: string }; tur: string }[];
  yetkinlik: CvAnahtarDeger[];
  diger: CvAnahtarDeger[];
}
export interface CvVerisi {
  iletisim: { konum: string; eposta: string; github: string; linkedin: string };
  tr: CvDili;
  en: CvDili;
}
