// İki dil desteği: Türkçe (varsayılan, kök adresler) ve İngilizce (/en altında).

export type Dil = 'tr' | 'en';
export type SayfaAnahtari = 'ana' | 'projeler' | 'yayinlar' | 'hakkimda' | 'cv';

export const YOLLAR: Record<Dil, Record<SayfaAnahtari, string>> = {
  tr: { ana: '/', projeler: '/projeler', yayinlar: '/yayinlar', hakkimda: '/hakkimda', cv: '/cv' },
  en: { ana: '/en', projeler: '/en/projects', yayinlar: '/en/publications', hakkimda: '/en/about', cv: '/en/cv' },
};

export const SAYFA_ADLARI: Record<Dil, Record<SayfaAnahtari, string>> = {
  tr: { ana: 'Ana Sayfa', projeler: 'Projeler', yayinlar: 'Yayınlar', hakkimda: 'Hakkımda', cv: 'CV' },
  en: { ana: 'Home', projeler: 'Projects', yayinlar: 'Publications', hakkimda: 'About', cv: 'CV' },
};

export function dilYolu(yol: string): Dil {
  return yol === '/en' || yol.startsWith('/en/') ? 'en' : 'tr';
}

const tr = {
  iletisim: 'İletişim',
  iletisimeGec: 'İletişime geç →',
  menuAc: 'Menüyü aç',
  menuKapat: 'Menüyü kapat',
  dilDegistir: 'Switch to English',
  // Hero
  merhaba: 'Merhaba, ben',
  cumleBas: 'Yazılımdan donanıma,',
  cumleSon: 'sistemler geliştiriyorum.',
  animasyonDurdur: 'Animasyonu duraklat',
  animasyonBaslat: 'Animasyonu başlat',
  calismaAlanlari: 'Çalışma alanları',
  // Ana sayfa
  kisaca: 'Kısaca',
  kisacaIpucu: <>Merak ediyorsan bir şey yaz. <b>oyun</b> ile küçük bir veri analizi oyunu başlar; grafikler yandaki panelde belirir.</>,
  hakkimdaFazla: 'Hakkımda daha fazlası',
  profiller: 'Profiller',
  kod: 'Kod',
  veri: 'Veri',
  githubAciklama: 'Projelerimin kaynak kodu ve öğrenme repolarım',
  kaggleAciklama: 'Not defterlerim ve veri çalışmalarım',
  oneCikan: 'Öne çıkan işler',
  tumProjeler: 'Tüm projeler',
  suAn: 'Şu an üzerinde çalıştıklarım',
  vakaCalismasi: 'Vaka çalışması',
  vakaGeri: '← Tüm projeler',
  vakaProblem: 'Problem',
  vakaVeri: 'Veri',
  vakaYontem: 'Yöntem',
  vakaSonuclar: 'Sonuçlar',
  vakaFarkli: 'Ne farklı yaptım',
  vakaSinirlar: 'Sınırlar',
  vakaTekrar: 'Nasıl tekrar çalıştırılır',
  vakaOrtam: 'Ortam',
  vakaVeriKaynagi: 'Veri kaynağı',
  vakaKomutlar: 'Komutlar',
  vakaSure: 'Süre',
  vakaYayin: 'Yayını gör',
  vakaVideo: 'Çalışırken',
  yayinlar: 'Yayınlar',
  tumYayinlar: 'Tüm yayınlar',
  // İletişim
  iletisimSoru: 'Bir fikrin, projen ya da sorun mu var?',
  iletisimBaslik: 'İletişime geçelim',
  // Projeler
  projelerGiris: "Enerji tahmininden hava aracı tanımaya, FPGA'dan öğrenme repolarına kadar üzerinde çalıştığım işler. Kodların hepsi GitHub'da.",
  tumKodBurada: 'Tüm kod burada',
  devamEden: 'Devam eden projeler',
  tamamlanan: 'Tamamlanan projeler',
  devamEdiyor: 'Devam ediyor',
  suAnki: 'Şu an',
  tumu: 'Tümü',
  kategoriSuz: 'Kategoriye göre süz',
  teknolojiler: 'Teknolojiler',
  koduGor: "Kodu GitHub'da gör",
  githubProfilim: 'GitHub profilim',
  canliDemo: 'Canlı demo',
  acikRepo: 'açık repo',
  takipci: 'takipçi',
  yildiz: 'yıldız',
  guncellendi: 'güncellendi',
  // Yayınlar
  yayinlarGiris: 'Bildiriler, kitap bölümleri ve birlikte çalıştığım insanlar. Her yayının atfını BibTeX olarak alabilirsin.',
  birlikteCalistiklarim: 'Birlikte çalıştıklarım',
  ortakYazarAgi: 'Ortak yazar ağı',
  akademikProfiller: 'Akademik profiller',
  aramaYeri: 'Başlık, yazar, yıl ya da DOI ara',
  aramaEtiket: 'Yayınlarda ara',
  tureGoreSuz: 'Türe göre süz',
  bibIndir: '.bib indir',
  aramaBos: 'Aramana uyan yayın yok.',
  atif: 'Atıf (BibTeX)',
  kopyala: 'Kopyala',
  kopyalandi: 'Kopyalandı ✓',
  devami: 'Devamını oku',
  daha_az: 'Daha az göster',
  // Ağ
  agBen: 'Ben',
  agYayin: 'Yayın',
  agOrtak: 'Ortak yazar',
  agIpucu: 'Düğümlerin üstüne gel, sürükle.',
  agYayinaGit: 'Tıkla, yayına git',
  agOrtakYayin: 'ortak yayın',
  agMerkez: 'Merkez',
  agOrtakYazar: 'ortak yazar',
  agYayinSayi: 'yayın',
  // Hakkımda
  ozgecmisIndir: 'Özgeçmişi indir (PDF)',
  cvSayfasi: 'Çevrimiçi CV',
  cvYazdir: 'PDF olarak indir',
  portreYok: 'Portre fotoğrafı',
  egitim: 'Eğitim',
  ilgiAlanlari: 'İlgi alanları',
  uygulamaAlanlari: 'Uygulama alanları',
  araclar: 'Araçlar',
  yolculuk: 'Yolculuk',
  yolculukAlt: 'Bugüne kadar',
};

export type Sozluk = typeof tr;

const en: Sozluk = {
  iletisim: 'Contact',
  iletisimeGec: 'Get in touch →',
  menuAc: 'Open menu',
  menuKapat: 'Close menu',
  dilDegistir: 'Türkçeye geç',
  merhaba: "Hi, I'm",
  cumleBas: 'I build systems that',
  cumleSon: '— from software to hardware.',
  animasyonDurdur: 'Pause animation',
  animasyonBaslat: 'Play animation',
  calismaAlanlari: 'Areas of work',
  kisaca: 'In short',
  kisacaIpucu: <>Curious? Type something. <b>play</b> starts a small data analysis game; charts appear in the side panel.</>,
  hakkimdaFazla: 'More about me',
  profiller: 'Profiles',
  kod: 'Code',
  veri: 'Data',
  githubAciklama: 'Source code of my projects and learning repos',
  kaggleAciklama: 'My notebooks and data work',
  oneCikan: 'Selected work',
  tumProjeler: 'All projects',
  suAn: 'What I am working on now',
  vakaCalismasi: 'Case study',
  vakaGeri: '← All projects',
  vakaProblem: 'Problem',
  vakaVeri: 'Data',
  vakaYontem: 'Method',
  vakaSonuclar: 'Results',
  vakaFarkli: 'What is different',
  vakaSinirlar: 'Limitations',
  vakaTekrar: 'How to reproduce',
  vakaOrtam: 'Environment',
  vakaVeriKaynagi: 'Data source',
  vakaKomutlar: 'Commands',
  vakaSure: 'Runtime',
  vakaYayin: 'See the publication',
  vakaVideo: 'In action',
  yayinlar: 'Publications',
  tumYayinlar: 'All publications',
  iletisimSoru: 'Have an idea, a project or a question?',
  iletisimBaslik: "Let's talk",
  projelerGiris: 'From energy forecasting to aircraft recognition, from FPGAs to learning repos: things I have worked on. All the code is on GitHub.',
  tumKodBurada: 'All the code lives here',
  devamEden: 'Ongoing projects',
  tamamlanan: 'Completed projects',
  devamEdiyor: 'In progress',
  suAnki: 'Now',
  tumu: 'All',
  kategoriSuz: 'Filter by category',
  teknolojiler: 'Technologies',
  koduGor: 'View code on GitHub',
  githubProfilim: 'My GitHub profile',
  canliDemo: 'Live demo',
  acikRepo: 'public repos',
  takipci: 'followers',
  yildiz: 'stars',
  guncellendi: 'updated',
  yayinlarGiris: 'Papers, book chapters and the people I work with. You can grab a BibTeX citation for every publication.',
  birlikteCalistiklarim: 'People I work with',
  ortakYazarAgi: 'Co-author network',
  akademikProfiller: 'Academic profiles',
  aramaYeri: 'Search title, author, year or DOI',
  aramaEtiket: 'Search publications',
  tureGoreSuz: 'Filter by type',
  bibIndir: 'download .bib',
  aramaBos: 'No publication matches your search.',
  atif: 'Cite (BibTeX)',
  kopyala: 'Copy',
  kopyalandi: 'Copied ✓',
  devami: 'Read more',
  daha_az: 'Show less',
  agBen: 'Me',
  agYayin: 'Publication',
  agOrtak: 'Co-author',
  agIpucu: 'Hover over the nodes, drag them around.',
  agYayinaGit: 'Click to jump to it',
  agOrtakYayin: 'shared publications',
  agMerkez: 'Center',
  agOrtakYazar: 'co-authors',
  agYayinSayi: 'publications',
  ozgecmisIndir: 'Download CV (PDF)',
  cvSayfasi: 'CV online',
  cvYazdir: 'Download as PDF',
  portreYok: 'Portrait',
  egitim: 'Education',
  ilgiAlanlari: 'Interests',
  uygulamaAlanlari: 'Application areas',
  araclar: 'Tools',
  yolculuk: 'Journey',
  yolculukAlt: 'So far',
};

export const METIN: Record<Dil, Sozluk> = { tr, en };

const YAYIN_TURU_EN: Record<string, string> = {
  'Konferans bildirisi': 'Conference paper',
  'Kitap bölümü': 'Book chapter',
  'Dergi makalesi': 'Journal article',
  Poster: 'Poster',
  Tez: 'Thesis',
  Diğer: 'Other',
};
export const yayinTuru = (tur: string, dil: Dil) => (dil === 'en' ? YAYIN_TURU_EN[tur] ?? tur : tur);

/** Nesnenin `en` alanındaki dolu değerleri İngilizce sürümde asıl alanların üstüne yazar. */
export function yerellestir<T extends object>(nesne: T, dil: Dil): T {
  const ceviri = (nesne as { en?: Record<string, unknown> }).en;
  if (dil !== 'en' || !ceviri) return nesne;
  const sonuc: Record<string, unknown> = { ...(nesne as Record<string, unknown>) };
  for (const [k, v] of Object.entries(ceviri)) {
    if (typeof v === 'string' ? v.trim() : Array.isArray(v) ? v.length > 0 : v && typeof v === 'object') {
      sonuc[k] = v && typeof v === 'object' && !Array.isArray(v) && typeof sonuc[k] === 'object'
        ? { ...(sonuc[k] as object), ...Object.fromEntries(Object.entries(v).filter(([, x]) => typeof x === 'string' ? x.trim() : true)) }
        : v;
    }
  }
  return sonuc as T;
}
