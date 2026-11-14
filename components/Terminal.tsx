'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { YOLLAR, type Dil } from '@/lib/dil';
import {
  ENERJI, ENERJI_KOLONLARI, IFF_MATRIS, IFF_SINIFLAR, SAYISAL, adGoster, enDusukRecall, enGucluIliski, enYuksekSaat,
  histogram, kimlik, korelasyonMatrisi, sqlCalistir, tabloMetni,
} from '@/lib/veriOyunu';
import Grafik, { type GrafikVerisi } from './Grafik';

type Satir = { tur: 'komut' | 'cikti' | 'vurgu' | 'soluk'; metin: React.ReactNode };

interface Props {
  dil?: Dil;
  kisaca: string;
  projeler: { id: string; baslik: string }[];
  yayinlar: { id: string; baslik: string; yil: string }[];
  github: string;
  kaggle: string;
  eposta: string;
}

const ISTEM = 'melih@baibu:~$';
const GIZLI_SAYI = '36'; // Ana sayfadaki animasyonda 36 nokta var

function sade(s: string) {
  return s.trim().toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');
}

type Cift = [string, string];
const GOREVLER: { soru: Cift; ipucu: Cift; cevap: () => string; aciklama: Cift }[] = [
  {
    soru: [
      'Bir haftalık ev enerji verisinde ortalama tüketimin en yüksek olduğu saat kaç?',
      'In a week of household energy data, at which hour is average consumption highest?',
    ],
    ipucu: [
      'SELECT saat, AVG(tuketim) FROM enerji GROUP BY saat ORDER BY avg(tuketim) DESC LIMIT 5',
      'SELECT hour, AVG(consumption) FROM energy GROUP BY hour ORDER BY avg(consumption) DESC LIMIT 5',
    ],
    cevap: () => String(enYuksekSaat()),
    aciklama: [
      'Akşam zirvesi: herkes eve dönüyor, ocak ve ışıklar açılıyor.',
      'The evening peak: everyone gets home, the stove and the lights go on.',
    ],
  },
  {
    soru: [
      'Tüketimle (mutlak değerce) en güçlü doğrusal ilişkisi olan değişken hangisi?',
      'Which variable has the strongest (absolute) linear relationship with consumption?',
    ],
    ipucu: [
      'heatmap yaz ve tuketim satırındaki en koyu hücreye bak. Eksi işaret de güçlü ilişki demek.',
      'Type heatmap and look for the strongest cell in the consumption row. A minus sign still means a strong relationship.',
    ],
    cevap: () => enGucluIliski(),
    aciklama: [
      'Hava soğudukça ısınma için tüketim artıyor. Bir de saate bak: korelasyonu ~0 ama ilişki var, yalnızca doğrusal değil. Dene: plot saat tuketim',
      'Colder weather means more heating. Now look at hour: its correlation is ~0, yet there is a relationship, just not a linear one. Try: plot hour consumption',
    ],
  },
  {
    soru: [
      'IFF sınıflandırıcısında doğruluğu (recall) en düşük sınıf hangisi?',
      'Which class has the lowest recall in the IFF classifier?',
    ],
    ipucu: [
      'confusion yaz; her satırın köşegenindeki sayıyı satır toplamına böl.',
      'Type confusion; divide each diagonal value by its row total.',
    ],
    cevap: () => enDusukRecall(),
    aciklama: [
      'Su-57 en çok F-35 ile karışıyor: ikisi de gizlilik odaklı, siluetleri benziyor.',
      'Su-57 is mostly confused with the F-35: both are stealth designs with similar silhouettes.',
    ],
  },
];

const kiyas = (s: string) => kimlik(s).replace(/:00$/, '').replace(/[^a-z0-9]/g, '');

function konfeti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const renkler = ['#5B8CFF', '#2EE6C5', '#FFD43B', '#B18CFF', '#6BE36B', '#FF5D73', '#FF8FD8'];
  const kap = document.createElement('div');
  kap.className = 'konfeti';
  for (let i = 0; i < 80; i++) {
    const p = document.createElement('span');
    p.style.left = `${Math.random() * 100}%`;
    p.style.background = renkler[i % renkler.length];
    p.style.animationDelay = `${Math.random() * 0.6}s`;
    p.style.animationDuration = `${1.6 + Math.random() * 1.4}s`;
    const boy = 6 + Math.round(Math.random() * 3) * 3;
    p.style.width = `${boy}px`;
    p.style.height = `${boy}px`;
    kap.appendChild(p);
  }
  document.body.appendChild(kap);
  setTimeout(() => kap.remove(), 3600);
}

/** Aynı komutun Türkçe ve İngilizce adları */
const KOMUT: Record<string, string[]> = {
  oyun: ['oyun', 'veri', 'basla', 'play', 'game', 'start'],
  sema: ['tablolar', 'sema', '\\d', '\\d enerji', 'describe enerji', 'desc enerji', 'tables', 'schema', '\\d energy', 'describe energy', 'desc energy'],
  gorev: ['gorev', 'task', 'quest'],
  ipucu: ['ipucu', 'hint'],
  isi: ['heatmap', 'korelasyon', 'isi haritasi', 'corr', 'correlation'],
  karisiklik: ['confusion', 'karisiklik', 'confusion matrix', 'karisiklik matrisi'],
  kolonlar: ['kolonlar', 'columns'],
  yardim: ['yardim', 'help', '?'],
  projeler: ['projeler', 'ls projeler', 'projects', 'ls projects'],
  yayinlar: ['yayinlar', 'ls yayinlar', 'publications', 'papers', 'ls publications'],
  iletisim: ['iletisim', 'mail', 'eposta', 'contact', 'email'],
  hakkimda: ['hakkimda', 'cat hakkimda.txt', 'about', 'cat about.txt'],
  ls: ['ls', 'ls -la', 'ls -a', 'ls -l'],
  kahve: ['kahve', 'coffee', 'cay', 'tea'],
  temizle: ['temizle', 'clear', 'cls'],
  cikis: ['exit', 'cikis', 'quit'],
};
const komutMu = (k: string, ad: keyof typeof KOMUT) => KOMUT[ad].includes(k);

export default function Terminal({ dil = 'tr', kisaca, projeler, yayinlar, github, kaggle, eposta }: Props) {
  const en = dil === 'en';
  const L = <T,>(tr: T, ing: T): T => (en ? ing : tr);
  const yollar = YOLLAR[dil];
  const kolonAd = (k: string) => adGoster(k, dil);

  const [satirlar, setSatirlar] = useState<Satir[]>([]);
  const [girdi, setGirdi] = useState('');
  const [hazir, setHazir] = useState(false);
  const [gecmis, setGecmis] = useState<string[]>([]);
  const [gecmisSira, setGecmisSira] = useState(-1);
  const kutu = useRef<HTMLDivElement>(null);
  const ekran = useRef<HTMLDivElement>(null);
  const alan = useRef<HTMLInputElement>(null);
  const basladi = useRef(false);
  const [grafik, setGrafik] = useState<GrafikVerisi | null>(null);
  const [grafikNo, setGrafikNo] = useState(0);
  const [gorev, setGorev] = useState(-1); // -1: oyun başlamadı, GOREVLER.length: bitti

  function ciz(g: GrafikVerisi) {
    setGrafik(g);
    setGrafikNo((n) => n + 1);
  }

  const ipucu: Satir = {
    tur: 'soluk',
    metin: L(
      <>Bir komut yaz: <b>yardim</b> ile başla, veriyle oynamak istersen <b>oyun</b> yaz. Bu sitede gizli bir şey de var…</>,
      <>Type a command: start with <b>help</b>, or type <b>play</b> to play with some data. There is also something hidden on this site…</>,
    ),
  };

  // Görünür olunca "whoami" yazılır
  useEffect(() => {
    const el = kutu.current;
    if (!el) return;
    const azHareket = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const baslat = () => {
      if (basladi.current) return;
      basladi.current = true;
      if (azHareket) {
        setSatirlar([{ tur: 'komut', metin: 'whoami' }, { tur: 'cikti', metin: kisaca }, ipucu]);
        setHazir(true);
        return;
      }
      const kelime = 'whoami';
      let i = 0;
      const id = setInterval(() => {
        i++;
        setSatirlar([{ tur: 'komut', metin: kelime.slice(0, i) }]);
        if (i === kelime.length) {
          clearInterval(id);
          setTimeout(() => {
            setSatirlar([{ tur: 'komut', metin: kelime }, { tur: 'cikti', metin: kisaca }, ipucu]);
            setHazir(true);
          }, 350);
        }
      }, 90);
    };
    const gozlem = new IntersectionObserver((e) => { if (e[0].isIntersecting) baslat(); }, { threshold: 0.4 });
    gozlem.observe(el);
    return () => gozlem.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kisaca]);

  useEffect(() => {
    ekran.current?.scrollTo({ top: ekran.current.scrollHeight });
  }, [satirlar]);

  function calistir(ham: string): Satir[] | 'temizle' {
    const k = sade(ham);
    const bag = (href: string, metin: string, dis = false) =>
      dis
        ? <a href={href} target="_blank" rel="noopener noreferrer">{metin}</a>
        : <Link href={href}>{metin}</Link>;
    const hata = (m: React.ReactNode): Satir[] => [{ tur: 'cikti', metin: <span className="t-hata">{m}</span> }];

    if (!k) return [];

    // ---------- Veri oyunu ----------
    const gorevMetni = (i: number): Satir[] => [
      { tur: 'vurgu', metin: `${L('görev', 'task')} ${i + 1}/${GOREVLER.length}` },
      { tur: 'cikti', metin: L(...GOREVLER[i].soru) },
      {
        tur: 'soluk',
        metin: L(
          <>cevabını <b>cevap …</b> diye yaz. Takılırsan <b>ipucu</b>.</>,
          <>type your answer as <b>answer …</b>. Stuck? Type <b>hint</b>.</>,
        ),
      },
    ];
    const sema: Satir = {
      tur: 'cikti',
      metin: L(
        <span className="t-tablo">
          <span><b>enerji</b> 168 satır · bir haftanın saatlik ölçümleri</span>
          <span>  gun (Pzt…Paz) · saat (0–23) · sicaklik (°C)</span>
          <span>  nem (%) · hafta_sonu (0/1) · tuketim (kWh)</span>
        </span>,
        <span className="t-tablo">
          <span><b>energy</b> 168 rows · hourly readings over one week</span>
          <span>  day (Mon…Sun) · hour (0–23) · temperature (°C)</span>
          <span>  humidity (%) · weekend (0/1) · consumption (kWh)</span>
        </span>,
      ),
    };

    if (/^\s*select\b/i.test(ham)) {
      try {
        const sonuc = sqlCalistir(ham, dil);
        const [a, b] = sonuc.satirlar[0] ?? [];
        if (sonuc.kolonlar.length === 2 && typeof b === 'number') {
          if (typeof a === 'number' && sonuc.satirlar.length > 30) {
            ciz({ tur: 'sacilim', baslik: `${sonuc.kolonlar[1]} ~ ${sonuc.kolonlar[0]}`, xAd: sonuc.kolonlar[0], yAd: sonuc.kolonlar[1], noktalar: sonuc.satirlar as [number, number][] });
          } else if (sonuc.satirlar.length >= 2 && sonuc.satirlar.length <= 31) {
            ciz({
              tur: 'cubuk',
              baslik: `${sonuc.kolonlar[1]} / ${sonuc.kolonlar[0]}`,
              etiketler: sonuc.satirlar.map((r) => String(r[0])),
              degerler: sonuc.satirlar.map((r) => r[1] as number),
              xAd: sonuc.kolonlar[0],
              yAd: sonuc.kolonlar[1],
            });
          }
        }
        return [{ tur: 'cikti', metin: <span className="t-sql">{tabloMetni(sonuc, dil)}</span> }];
      } catch (e) {
        return hata(<>{L('hata', 'error')}: {(e as Error).message}</>);
      }
    }
    if (komutMu(k, 'oyun')) {
      ciz({ tur: 'histogram', baslik: L('tuketim dağılımı (kWh)', 'consumption distribution (kWh)'), ad: kolonAd('tuketim'), kutular: histogram('tuketim') });
      if (gorev >= 0 && gorev < GOREVLER.length) return [{ tur: 'cikti', metin: L('oyun zaten sürüyor.', 'the game is already running.') }, ...gorevMetni(gorev)];
      setGorev(0);
      return [
        { tur: 'vurgu', metin: L('veri analizi oyunu', 'data analysis game') },
        {
          tur: 'cikti',
          metin: L(
            'Üç görev var. Elinde bir SQL motoru ve birkaç grafik komutu var; grafikler yan panelde belirir.',
            'Three tasks. You have a SQL engine and a few chart commands; charts appear in the side panel.',
          ),
        },
        sema,
        {
          tur: 'cikti',
          metin: L(
            <span className="t-tablo">
              <span><b>SELECT …</b> enerji tablosunda sorgu (GROUP BY, ORDER BY, LIMIT, AVG/SUM/COUNT/MIN/MAX)</span>
              <span><b>heatmap</b> korelasyon ısı haritası</span>
              <span><b>confusion</b> IFF modelinin karışıklık matrisi</span>
              <span><b>plot x y</b> saçılım grafiği · <b>hist x</b> histogram</span>
            </span>,
            <span className="t-tablo">
              <span><b>SELECT …</b> query the energy table (GROUP BY, ORDER BY, LIMIT, AVG/SUM/COUNT/MIN/MAX)</span>
              <span><b>heatmap</b> correlation heatmap</span>
              <span><b>confusion</b> confusion matrix of the IFF model</span>
              <span><b>plot x y</b> scatter plot · <b>hist x</b> histogram</span>
            </span>,
          ),
        },
        ...gorevMetni(0),
      ];
    }
    if (komutMu(k, 'sema')) return [sema];
    if (komutMu(k, 'gorev')) {
      if (gorev < 0) return [{ tur: 'cikti', metin: L(<>önce <b>oyun</b> yaz.</>, <>type <b>play</b> first.</>) }];
      if (gorev >= GOREVLER.length) return [{ tur: 'vurgu', metin: L('bütün görevler tamam.', 'all tasks done.') }];
      return gorevMetni(gorev);
    }
    if (komutMu(k, 'ipucu')) {
      if (gorev < 0 || gorev >= GOREVLER.length) {
        return [{ tur: 'soluk', metin: L('ipucu mu? Belki .gizli/ klasörüne bakmalısın…', 'a hint? Maybe take a look at the .hidden/ folder…') }];
      }
      return [{ tur: 'soluk', metin: L(...GOREVLER[gorev].ipucu) }];
    }
    if (/^(cevap|answer)\b/.test(k)) {
      if (gorev < 0) return [{ tur: 'cikti', metin: L(<>önce <b>oyun</b> yaz.</>, <>type <b>play</b> first.</>) }];
      if (gorev >= GOREVLER.length) return [{ tur: 'vurgu', metin: L('bütün görevler zaten tamam.', 'all tasks are already done.') }];
      const verilen = kiyas(k.replace(/^(cevap|answer)\s*/, ''));
      if (!verilen) return [{ tur: 'soluk', metin: L('cevap ne? örn. cevap 12', 'what is it? e.g. answer 12') }];
      if (verilen !== kiyas(GOREVLER[gorev].cevap())) {
        return [{ tur: 'cikti', metin: L(<>olmadı, tekrar dene. Takıldıysan <b>ipucu</b>.</>, <>not quite, try again. Stuck? Type <b>hint</b>.</>) }];
      }
      const aciklama: Satir = { tur: 'cikti', metin: L(...GOREVLER[gorev].aciklama) };
      const sonraki = gorev + 1;
      setGorev(sonraki);
      if (sonraki < GOREVLER.length) return [{ tur: 'vurgu', metin: L('doğru!', 'correct!') }, aciklama, ...gorevMetni(sonraki)];
      setTimeout(konfeti, 50);
      return [
        { tur: 'vurgu', metin: L('doğru! üç görev de tamam.', 'correct! all three tasks done.') },
        aciklama,
        {
          tur: 'cikti',
          metin: L(
            'Veriye soru sordun, grafiği okudun, modelin nerede yanıldığını buldun. Benim işim de tam olarak bu; birlikte bir şey yapmak istersen iletisim yaz.',
            'You queried the data, read the charts and found where the model goes wrong. That is exactly what I do; if you want to build something together, type contact.',
          ),
        },
      ];
    }
    if (komutMu(k, 'isi')) {
      ciz({ tur: 'isi', baslik: L('korelasyon matrisi (Pearson)', 'correlation matrix (Pearson)'), etiketler: SAYISAL.map(kolonAd), matris: korelasyonMatrisi() });
      return [{
        tur: 'cikti',
        metin: L(
          'korelasyon ısı haritası panelde. +1 birlikte artar, −1 biri artarken diğeri azalır, 0 doğrusal ilişki yok.',
          'the correlation heatmap is in the panel. +1 rise together, −1 one rises as the other falls, 0 no linear relationship.',
        ),
      }];
    }
    if (komutMu(k, 'karisiklik')) {
      ciz({ tur: 'karisiklik', baslik: L('IFF sınıflandırıcı · karışıklık matrisi', 'IFF classifier · confusion matrix'), siniflar: IFF_SINIFLAR, matris: IFF_MATRIS });
      const dogru = IFF_MATRIS.reduce((t, r, i) => t + r[i], 0);
      const top = IFF_MATRIS.flat().reduce((a, b) => a + b, 0);
      const oran = ((dogru / top) * 100).toFixed(1);
      return [{
        tur: 'cikti',
        metin: L(
          `EfficientNetB0 · ${top} test görüntüsü · doğruluk %${oran.replace('.', ',')}. Satırlar gerçek sınıf, sütunlar tahmin.`,
          `EfficientNetB0 · ${top} test images · accuracy ${oran}%. Rows are the true class, columns the prediction.`,
        ),
      }];
    }
    {
      const m = /^(plot|scatter|ciz)\s+(\S+)\s+(\S+)$/.exec(k);
      if (m) {
        const [x, y] = [kimlik(m[2]), kimlik(m[3])];
        const yok = [x, y].find((c) => !SAYISAL.includes(c));
        if (yok) return hata(L(`sayısal kolon değil: ${yok} (seçenekler: ${SAYISAL.join(', ')})`, `not a numeric column: ${kolonAd(yok)} (options: ${SAYISAL.map(kolonAd).join(', ')})`));
        ciz({ tur: 'sacilim', baslik: `${kolonAd(y)} ~ ${kolonAd(x)}`, xAd: kolonAd(x), yAd: kolonAd(y), noktalar: ENERJI.map((r) => [r[x] as number, r[y] as number]) });
        return [{ tur: 'cikti', metin: L(`saçılım grafiği panelde: ${ENERJI.length} nokta ve en küçük kareler doğrusu.`, `scatter plot in the panel: ${ENERJI.length} points and the least squares line.`) }];
      }
      const h = /^(hist|histogram)\s+(\S+)$/.exec(k);
      if (h) {
        const kol = kimlik(h[2]);
        if (!SAYISAL.includes(kol)) return hata(L(`sayısal kolon değil: ${kol} (seçenekler: ${SAYISAL.join(', ')})`, `not a numeric column: ${kolonAd(kol)} (options: ${SAYISAL.map(kolonAd).join(', ')})`));
        ciz({ tur: 'histogram', baslik: L(`${kol} dağılımı`, `${kolonAd(kol)} distribution`), ad: kolonAd(kol), kutular: histogram(kol) });
        return [{ tur: 'cikti', metin: L(`${kol} histogramı panelde.`, `${kolonAd(kol)} histogram in the panel.`) }];
      }
    }
    if (komutMu(k, 'kolonlar')) return [{ tur: 'cikti', metin: ENERJI_KOLONLARI.map(kolonAd).join(', ') }];
    if (komutMu(k, 'yardim')) {
      return [{
        tur: 'cikti',
        metin: L(
          <span className="t-tablo">
            <span><b>oyun</b> veri analizi oyununu başlat</span>
            <span><b>whoami</b> ben kimim</span>
            <span><b>projeler</b> üzerinde çalıştıklarım</span>
            <span><b>yayinlar</b> bildiri ve bölümler</span>
            <span><b>iletisim</b> bana ulaş</span>
            <span><b>github</b> · <b>kaggle</b> profillerim</span>
            <span><b>ls</b> dosyalara göz at</span>
            <span><b>temizle</b> ekranı sil</span>
          </span>,
          <span className="t-tablo">
            <span><b>play</b> start the data analysis game</span>
            <span><b>whoami</b> who I am</span>
            <span><b>projects</b> things I have built</span>
            <span><b>publications</b> papers and chapters</span>
            <span><b>contact</b> reach me</span>
            <span><b>github</b> · <b>kaggle</b> my profiles</span>
            <span><b>ls</b> look around</span>
            <span><b>clear</b> clear the screen</span>
          </span>,
        ),
      }];
    }
    if (k === 'whoami') return [{ tur: 'cikti', metin: kisaca }];
    if (komutMu(k, 'projeler')) {
      return [{
        tur: 'cikti',
        metin: (
          <span className="t-tablo">
            {projeler.map((p, i) => (
              <span key={p.id}>{String(i + 1).padStart(2, '0')} {bag(`${yollar.projeler}#${p.id}`, p.baslik)}</span>
            ))}
          </span>
        ),
      }];
    }
    if (komutMu(k, 'yayinlar')) {
      return [{
        tur: 'cikti',
        metin: (
          <span className="t-tablo">
            {yayinlar.map((y) => (
              <span key={y.id}>{y.yil} {bag(`${yollar.yayinlar}#${y.id}`, y.baslik)}</span>
            ))}
          </span>
        ),
      }];
    }
    if (komutMu(k, 'iletisim')) {
      return [{
        tur: 'cikti',
        metin: (
          <span className="t-tablo">
            {eposta && <span>{L('e-posta', 'email')} → {bag(eposta, eposta.replace(/^mailto:/, '') || 'e-posta', true)}</span>}
            <span>github → {bag(github, github.replace(/^https?:\/\//, ''), true)}</span>
            <span>kaggle → {bag(kaggle, kaggle.replace(/^https?:\/\//, ''), true)}</span>
          </span>
        ),
      }];
    }
    if (k === 'github') return [{ tur: 'cikti', metin: <>→ {bag(github, github.replace(/^https?:\/\//, ''), true)}</> }];
    if (k === 'kaggle') return [{ tur: 'cikti', metin: <>→ {bag(kaggle, kaggle.replace(/^https?:\/\//, ''), true)}</> }];
    if (komutMu(k, 'hakkimda')) return [{ tur: 'cikti', metin: <>→ {bag(yollar.hakkimda, L('hakkimda sayfası', 'about page'))}</> }];
    if (komutMu(k, 'ls')) {
      return [{
        tur: 'cikti',
        metin: L(
          <span className="t-ls"><span>projeler/</span><span>yayinlar/</span><span>hakkimda.txt</span><span className="t-gizli-dosya">.gizli/</span></span>,
          <span className="t-ls"><span>projects/</span><span>publications/</span><span>about.txt</span><span className="t-gizli-dosya">.hidden/</span></span>,
        ),
      }];
    }
    if (k.includes('gizli') || k.includes('hidden')) {
      return [
        { tur: 'cikti', metin: L('erişim reddedildi: .gizli/ şifreli.', 'access denied: .hidden/ is locked.') },
        {
          tur: 'soluk',
          metin: L(
            'ipucu: şifre bir sayı. Sayfanın en üstündeki animasyonda kaç nokta dans ediyor?',
            'hint: the password is a number. How many dots are dancing in the animation at the top of the page?',
          ),
        },
      ];
    }
    if (k === GIZLI_SAYI) {
      setTimeout(konfeti, 50);
      return [
        { tur: 'vurgu', metin: L('şifre doğru. .gizli/ açıldı.', 'password accepted. .hidden/ unlocked.') },
        {
          tur: 'cikti',
          metin: L(
            'Buraya kadar geldiysen merak eden birisin; bu iyi bir işaret. Bir kahve eşliğinde konuşalım mı?',
            'If you made it this far, you are curious, and that is a good sign. Shall we talk over a coffee?',
          ),
        },
        { tur: 'cikti', metin: <>→ {eposta ? bag(eposta, L('bana yaz', 'write to me'), true) : bag(github, 'github', true)}</> },
      ];
    }
    if (k.startsWith('sudo')) return [{ tur: 'cikti', metin: L('misafir sudo yetkisine sahip değil. Bu deneme kayda geçti.', 'guest is not in the sudoers file. This incident will be reported.') }];
    if (komutMu(k, 'kahve')) {
      return [{ tur: 'cikti', metin: L('HTTP 418: Ben bir çaydanlığım. Yine de demlenmesi 5 dakika sürer.', "HTTP 418: I'm a teapot. Still, it needs 5 minutes to brew.") }];
    }
    if (komutMu(k, 'temizle')) return 'temizle';
    if (komutMu(k, 'cikis')) return [{ tur: 'cikti', metin: L('çıkış yok. Burası tek yönlü bir merak tüneli.', 'there is no exit. This is a one-way tunnel of curiosity.') }];
    return [{
      tur: 'cikti',
      metin: L(
        <>komut bulunamadı: {ham.trim()} — <b>yardim</b> yaz.</>,
        <>command not found: {ham.trim()} — type <b>help</b>.</>,
      ),
    }];
  }

  function isle(komut: string) {
    const sonuc = calistir(komut);
    if (komut.trim()) setGecmis((g) => [komut, ...g].slice(0, 30));
    setGecmisSira(-1);
    if (sonuc === 'temizle') setSatirlar([]);
    else setSatirlar((s) => [...s, { tur: 'komut', metin: komut }, ...sonuc]);
  }

  function gonder(e: React.FormEvent) {
    e.preventDefault();
    isle(girdi);
    setGirdi('');
  }

  function oneri(komut: string) {
    setHazir(true);
    basladi.current = true;
    isle(komut);
    alan.current?.focus({ preventScroll: true });
  }

  function tus(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'ArrowUp' && gecmis.length) {
      e.preventDefault();
      const s = Math.min(gecmisSira + 1, gecmis.length - 1);
      setGecmisSira(s);
      setGirdi(gecmis[s]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const s = gecmisSira - 1;
      setGecmisSira(s);
      setGirdi(s < 0 ? '' : gecmis[s]);
    }
  }

  const oneriler = L(['oyun', 'heatmap', 'confusion', 'plot sicaklik tuketim'], ['play', 'heatmap', 'confusion', 'plot temperature consumption']);

  return (
    <div className="terminal-kap">
      <div className="terminal" ref={kutu} onClick={() => alan.current?.focus({ preventScroll: true })}>
        <div className="terminal-ust" aria-hidden="true">
          <span /><span /><span />
          <span className="terminal-ad">melih — zsh</span>
        </div>
        <div className="terminal-ekran" ref={ekran} aria-live="polite">
          {satirlar.map((s, i) => (
            <div key={i} className={`t-satir t-${s.tur}`}>
              {s.tur === 'komut' && <span className="t-istem">{ISTEM}</span>}
              {s.metin}
              {!hazir && i === satirlar.length - 1 && s.tur === 'komut' && <span className="t-imlec" />}
            </div>
          ))}
          {hazir && (
            <form className="t-satir t-komut" onSubmit={gonder}>
              <label className="t-istem" htmlFor="terminal-girdi">{ISTEM}</label>
              <input
                id="terminal-girdi"
                ref={alan}
                value={girdi}
                onChange={(e) => setGirdi(e.target.value)}
                onKeyDown={tus}
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                aria-label={L('Terminal komutu', 'Terminal command')}
              />
            </form>
          )}
        </div>
      </div>
      <aside className="panel" aria-label={L('Grafik paneli', 'Chart panel')}>
        <div className="terminal-ust">
          <span className="terminal-ad panel-ad">{L('çıktı / grafik', 'output / chart')}</span>
        </div>
        <div className="panel-govde">
          {grafik ? (
            <div key={grafikNo} className="panel-grafik"><Grafik veri={grafik} dil={dil} /></div>
          ) : (
            <div className="panel-bos">
              <svg viewBox="0 0 120 80" aria-hidden="true" className="panel-bos-cizim">
                {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={6 + i * 19} y={70 - [18, 34, 26, 50, 42, 62][i]} width="13" height={[18, 34, 26, 50, 42, 62][i]} />)}
              </svg>
              <p>{L('Grafikler burada belirir.', 'Charts show up here.')}</p>
              <div className="panel-oneriler">
                {oneriler.map((c) => (
                  <button key={c} type="button" onClick={() => oneri(c)}>{c}</button>
                ))}
              </div>
            </div>
          )}
        </div>
        {gorev >= 0 && (
          <div className="panel-ilerleme" aria-label={`${L('Görev ilerlemesi', 'Task progress')}: ${Math.min(gorev, GOREVLER.length)}/${GOREVLER.length}`}>
            {GOREVLER.map((_, i) => <span key={i} className={i < gorev ? 'tamam' : i === gorev ? 'simdi' : ''} />)}
            <span className="panel-ilerleme-yazi">
              {gorev >= GOREVLER.length ? L('tamamlandı', 'complete') : `${L('görev', 'task')} ${gorev + 1}/${GOREVLER.length}`}
            </span>
          </div>
        )}
      </aside>
    </div>
  );
}
