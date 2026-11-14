// Ana sayfadaki animasyonun sahne verileri.
// Koordinatlar 1280x720'lik bir tuvalde; grafik x = 440..1220 aralığında durur.

export const SAHNE_SURESI = 5000;

export const RENKLER = [
  '#5B8CFF', '#2EE6C5', '#FFD43B', '#B18CFF', '#6BE36B',
  '#3FC8FF', '#FF5D73', '#E0A3FF', '#D4F53C', '#FF8FD8',
];

export const MODELLER = [
  'Lineer regresyon', 'K-Means kümeleme', 'Sınıflandırma', 'Temel bileşen analizi', 'Random Forest',
  'Zaman serisi tahmini', 'Anomali tespiti', 'Yapay sinir ağı', 'Evrişimli sinir ağı', 'LLM ve RAG',
];

export const FIILLER = [
  'tahmin eden', 'kümeleyen', 'sınıflandıran', 'boyut indirgeyen', 'karar veren',
  'geleceği öngören', 'anomali yakalayan', 'veriden öğrenen', 'görüntüyü tanıyan', 'bilgiye erişen',
];

export const BANT_METINLERI = [
  ['Regresyon', 'Sürekli değer tahmini', 'Enerji tüketimi', 'Hata metrikleri'],
  ['K-Means', 'Kümeleme', 'Rejim ayırma', 'Etiketsiz veri'],
  ['Sınıflandırma', 'Karar sınırı', 'Etiketli veri', 'Olasılık'],
  ['PCA', 'Boyut indirgeme', 'Ana bileşenler', 'Varyans'],
  ['Random Forest', 'Karar ağaçları', 'Topluluk öğrenmesi', 'Özellik önemi'],
  ['Zaman serisi', 'PatchTST', 'Autoformer', 'Güneş ışınımı'],
  ['Anomali tespiti', 'Aykırı değer', 'Eşik izleme', 'Gerçek zamanlı veri'],
  ['Sinir ağları', 'Katmanlar', 'Geri yayılım', 'Aktivasyon'],
  ['Evrişimli ağlar', 'EfficientNet', 'Hava aracı tanıma', 'Transfer öğrenme'],
  ['LLM ve RAG', 'Vektör arama', 'Bağlamla yanıt', 'Belge parçaları'],
];

export const MODELLER_EN = [
  'Linear regression', 'K-Means clustering', 'Classification', 'Principal component analysis', 'Random Forest',
  'Time series forecasting', 'Anomaly detection', 'Neural network', 'Convolutional neural network', 'LLM and RAG',
];

export const FIILLER_EN = [
  'predict', 'cluster', 'classify', 'compress dimensions', 'make decisions',
  'forecast the future', 'catch anomalies', 'learn from data', 'recognize images', 'retrieve knowledge',
];

export const BANT_METINLERI_EN = [
  ['Regression', 'Continuous prediction', 'Energy consumption', 'Error metrics'],
  ['K-Means', 'Clustering', 'Regime detection', 'Unlabeled data'],
  ['Classification', 'Decision boundary', 'Labeled data', 'Probability'],
  ['PCA', 'Dimensionality reduction', 'Principal components', 'Variance'],
  ['Random Forest', 'Decision trees', 'Ensemble learning', 'Feature importance'],
  ['Time series', 'PatchTST', 'Autoformer', 'Solar irradiance'],
  ['Anomaly detection', 'Outliers', 'Threshold monitoring', 'Real-time data'],
  ['Neural networks', 'Layers', 'Backpropagation', 'Activation'],
  ['Convolutional networks', 'EfficientNet', 'Aircraft recognition', 'Transfer learning'],
  ['LLM and RAG', 'Vector search', 'Grounded answers', 'Document chunks'],
];

/** Sahnelerdeki küçük etiketler: [tr, en] */
export const SAHNE_ETIKETLERI = {
  artiklar: ['Artıklar', 'Residuals'],
  merkezler: ['k = 3 · merkezler', 'k = 3 · centroids'],
  sinifA: ['Sınıf A', 'Class A'],
  sinifB: ['Sınıf B', 'Class B'],
  kararSiniri: ['Karar sınırı', 'Decision boundary'],
  agac: ['Ağaç', 'Tree'],
  cogunluk: ['Çoğunluk oyu', 'Majority vote'],
  gecmis: ['Geçmiş', 'History'],
  tahmin: ['Tahmin', 'Forecast'],
  normal: ['Normal davranış', 'Normal behaviour'],
  anomali: ['Anomali', 'Anomaly'],
  girdi: ['Girdi', 'Input'],
  gizli: ['Gizli katmanlar', 'Hidden layers'],
  cikti: ['Çıktı', 'Output'],
  goruntu: ['Girdi görüntüsü', 'Input image'],
  ozellik: ['Özellik haritası', 'Feature map'],
  vektor: ['Vektör deposu', 'Vector store'],
  yanit: ['Yanıt', 'Answer'],
} as const;

/** 'A' = o sahnenin vurgu rengi */
export interface Nokta { x: number; y: number; f: string }

export interface SahneVerisi {
  L: Nokta[][];
  rfYol: string;
  ragYol: string;
  anomYol: string;
  agYol: string;
  residYol: string;
  tsGecmis: string;
  tsTahmin: string;
  hucreler: number[];
  boy: number[];
  jit: [number, number][];
}

const N = 36;
const W = '#F4F4F5';
const G = '#7A7A7A';
const D = '#333336';
const A = 'A';

// Her yüklemede aynı görünsün diye deterministik "rastgele" sayı
function r(i: number, k: number) {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

export function sahneVerisi(): SahneVerisi {
  const C = [[600, 230], [1040, 300], [800, 520]];
  const roots = [560, 820, 1080];
  const off = [-105, -35, 35, 105];
  const secili: Record<number, true> = { 8: true, 15: true, 22: true, 27: true };
  const aykiri: Record<number, [number, number]> = {
    3: [520, 140], 11: [1160, 170], 19: [1180, 560], 27: [500, 600], 34: [1010, 640],
  };

  // Sinir ağı katmanları
  const katmanlar = [6, 10, 10, 7, 3];
  const kx = [500, 680, 860, 1040, 1200];
  const agNoktalari: Nokta[] = [];
  const agKatmanlari: Nokta[][] = [];
  katmanlar.forEach((n, a) => {
    const kat: Nokta[] = [];
    for (let b = 0; b < n; b++) {
      const p = { x: kx[a], y: 370 + (b - (n - 1) / 2) * 52, f: a === 0 ? W : a === katmanlar.length - 1 ? A : G };
      kat.push(p);
      agNoktalari.push(p);
    }
    agKatmanlari.push(kat);
  });
  let agYol = '';
  for (let a = 0; a < agKatmanlari.length - 1; a++) {
    for (const u of agKatmanlari[a]) {
      for (const w of agKatmanlari[a + 1]) {
        agYol += `M${u.x} ${u.y.toFixed(0)}L${w.x} ${w.y.toFixed(0)}`;
      }
    }
  }

  const L: Nokta[][] = Array.from({ length: 10 }, () => []);
  let ragYol = '';
  let anomYol = '';
  let residYol = '';
  let tsGecmis = '';
  let tsTahmin = '';
  const boy: number[] = [];
  const jit: [number, number][] = [];

  for (let i = 0; i < N; i++) {
    const t = i / (N - 1);
    boy.push(r(i, 12) > 0.7 ? 12 : 9);
    jit.push([(r(i, 13) - 0.5) * 60, (r(i, 14) - 0.5) * 60]);

    // 0 — Lineer regresyon
    const rx0 = 460 + t * 720;
    const ry0 = 570 - t * 400 + (r(i, 1) - 0.5) * 130;
    L[0].push({ x: rx0, y: ry0, f: W });
    residYol += `M${rx0.toFixed(0)} ${ry0.toFixed(0)}V${(581 - 0.5553 * (rx0 - 440)).toFixed(0)}`;

    // 1 — K-Means
    const c = i % 3;
    const ang = r(i, 2) * 6.283;
    const d = 20 + r(i, 3) * 80;
    L[1].push({ x: C[c][0] + Math.cos(ang) * d * 1.2, y: C[c][1] + Math.sin(ang) * d, f: [W, A, G][c] });

    // 2 — Sınıflandırma
    const k = i % 2;
    L[2].push({ x: k ? 900 + r(i, 4) * 280 : 470 + r(i, 4) * 260, y: 130 + r(i, 5) * 460, f: k ? A : W });

    // 3 — PCA
    const pp = r(i, 6);
    const q = (r(i, 7) - 0.5) * 90;
    L[3].push({ x: 480 + pp * 700 + 0.496 * q, y: 560 - pp * 400 + 0.868 * q, f: W });

    // 4 — Random Forest
    const leaf = i % 12;
    const tree = Math.floor(leaf / 4);
    const l = leaf % 4;
    L[4].push({ x: roots[tree] + off[l], y: 450 + Math.floor(i / 12) * 30, f: l % 2 ? A : W });

    // 5 — Zaman serisi
    const tx = 460 + t * 740;
    const ty = 420 - t * 140 + Math.sin(t * 11) * 80 + (r(i, 8) - 0.5) * 24;
    L[5].push({ x: tx, y: ty, f: i < 26 ? W : A });
    if (i <= 25) tsGecmis += `${i === 0 ? 'M' : 'L'}${tx.toFixed(0)} ${ty.toFixed(0)}`;
    if (i >= 25) tsTahmin += `${i === 25 ? 'M' : 'L'}${tx.toFixed(0)} ${ty.toFixed(0)}`;

    // 6 — Anomali tespiti
    if (aykiri[i]) {
      const [ox, oy] = aykiri[i];
      L[6].push({ x: ox, y: oy, f: A });
      anomYol += `M${ox - 26} ${oy}a26 26 0 1 0 52 0a26 26 0 1 0 -52 0`;
    } else {
      const an = r(i, 10) * 6.283;
      const dd = 15 + r(i, 11) * 110;
      L[6].push({ x: 780 + Math.cos(an) * dd * 1.3, y: 380 + Math.sin(an) * dd, f: i % 3 ? W : G });
    }

    // 7 — Sinir ağı
    L[7].push(agNoktalari[i]);

    // 8 — CNN
    const row = Math.floor(i / 6);
    const col = i % 6;
    const desen = row === 2 || col === 2 || (row === 5 && (col === 1 || col === 3));
    L[8].push({ x: 520 + col * 56, y: 170 + row * 56, f: desen ? A : D });

    // 9 — RAG
    const gx = 470 + col * 52;
    const gy = 190 + row * 52;
    L[9].push({ x: gx, y: gy, f: secili[i] ? A : D });
    if (secili[i]) ragYol += `M${gx} ${gy}L905 320`;
  }
  ragYol += 'M1015 320L1090 320';

  let rfYol = '';
  for (const rx of roots) {
    rfYol += `M${rx} 150L${rx - 70} 280M${rx} 150L${rx + 70} 280`;
    rfYol += `M${rx - 70} 280L${rx - 105} 410M${rx - 70} 280L${rx - 35} 410`;
    rfYol += `M${rx + 70} 280L${rx + 35} 410M${rx + 70} 280L${rx + 105} 410`;
  }

  const seviye = [0.1, 0.1, 0.28, 0.5, 0.75, 1];
  const hucreler: number[] = [];
  for (let h = 0; h < 22 * 7; h++) hucreler.push(seviye[Math.floor(r(h, 9) * seviye.length)]);

  return { L, rfYol, ragYol, anomYol, agYol, residYol, tsGecmis, tsTahmin, hucreler, boy, jit };
}

/** Tuval koordinatını ekran yüzdesine çevirir (grafik grubu: translate(248 0) scale(0.8 1)) */
export function yuzde(x: number, y: number) {
  return { x: ((0.8 * x + 248) / 12.8).toFixed(2), y: (y / 7.2).toFixed(2) };
}
