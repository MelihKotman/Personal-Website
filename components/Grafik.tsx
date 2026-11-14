'use client';

export type GrafikVerisi =
  | { tur: 'cubuk'; baslik: string; etiketler: string[]; degerler: number[]; xAd: string; yAd: string }
  | { tur: 'isi'; baslik: string; etiketler: string[]; matris: number[][] }
  | { tur: 'karisiklik'; baslik: string; siniflar: string[]; matris: number[][] }
  | { tur: 'sacilim'; baslik: string; xAd: string; yAd: string; noktalar: [number, number][] }
  | { tur: 'histogram'; baslik: string; ad: string; kutular: { bas: number; son: number; sayi: number }[] };

const W = 420;
const H = 320;
const s = (i: number) => ({ '--i': i } as React.CSSProperties);
const kisa = (n: number) => (Math.abs(n) >= 100 ? n.toFixed(0) : Math.abs(n) >= 10 ? n.toFixed(1) : n.toFixed(2));

function Cubuk({ etiketler, degerler, xAd, yAd }: { etiketler: string[]; degerler: number[]; xAd: string; yAd: string }) {
  const sol = 44, alt = 40, ust = 16, sag = 8;
  const max = Math.max(...degerler, 0) || 1;
  const min = Math.min(0, ...degerler);
  const gw = (W - sol - sag) / degerler.length;
  const y = (v: number) => ust + (H - ust - alt) * (1 - (v - min) / (max - min));
  const enb = degerler.indexOf(Math.max(...degerler));
  const adim = Math.ceil(degerler.length / 12);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="grafik-svg">
      {[0, 0.5, 1].map((t) => {
        const v = min + (max - min) * t;
        return (
          <g key={t}>
            <line x1={sol} x2={W - sag} y1={y(v)} y2={y(v)} className="g-izgara" />
            <text x={sol - 6} y={y(v) + 4} textAnchor="end" className="g-yazi">{kisa(v)}</text>
          </g>
        );
      })}
      {degerler.map((v, i) => (
        <g key={i}>
          <rect
            className={`g-cubuk${i === enb ? ' enb' : ''}`}
            style={s(i)}
            x={sol + i * gw + gw * 0.12}
            width={gw * 0.76}
            y={Math.min(y(v), y(0))}
            height={Math.abs(y(0) - y(v))}
          />
          {i % adim === 0 && (
            <text x={sol + i * gw + gw / 2} y={H - alt + 16} textAnchor="middle" className="g-yazi">{etiketler[i]}</text>
          )}
        </g>
      ))}
      <text x={(W + sol) / 2} y={H - 6} textAnchor="middle" className="g-eksen">{xAd}</text>
      <text x={12} y={(H - alt) / 2} textAnchor="middle" className="g-eksen" transform={`rotate(-90 12 ${(H - alt) / 2})`}>{yAd}</text>
    </svg>
  );
}

function Matris({ etiketler, matris, tur, en }: { etiketler: string[]; matris: number[][]; tur: 'isi' | 'karisiklik'; en: boolean }) {
  const n = etiketler.length;
  const sol = tur === 'isi' ? 82 : 60, ust = tur === 'isi' ? 12 : 26;
  const alt = 56;
  const boy = Math.min((W - sol - 8) / n, (H - ust - alt) / n);
  const satirToplam = matris.map((r) => r.reduce((a, b) => a + b, 0));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="grafik-svg">
      {tur === 'karisiklik' && (
        <text x={sol + (boy * n) / 2} y={14} textAnchor="middle" className="g-eksen">{en ? 'Predicted →' : 'Tahmin →'}</text>
      )}
      {matris.map((satir, i) => satir.map((v, j) => {
        let renk = 'g-hucre';
        let opak: number;
        if (tur === 'isi') {
          opak = Math.abs(v);
          renk += v >= 0 ? ' arti' : ' eksi';
        } else {
          const oran = v / (satirToplam[i] || 1);
          if (i === j) { opak = 0.25 + 0.75 * oran; renk += ' arti'; } else { opak = v ? Math.min(1, 0.35 + v / 5) : 0.06; renk += v ? ' hata' : ' bos'; }
        }
        const koyuYazi = opak > 0.55 && !renk.includes('bos');
        return (
          <g key={`${i}-${j}`} style={s(i + j)} className="g-hucre-g">
            <rect className={renk} x={sol + j * boy} y={ust + i * boy} width={boy - 2} height={boy - 2} style={{ opacity: Math.max(opak, 0.06) }} />
            <text
              x={sol + j * boy + boy / 2 - 1}
              y={ust + i * boy + boy / 2 + 4}
              textAnchor="middle"
              className={`g-deger${koyuYazi ? ' koyu' : ''}`}
            >
              {tur === 'isi' ? v.toFixed(2) : v}
            </text>
          </g>
        );
      }))}
      {etiketler.map((e, i) => (
        <g key={e}>
          <text x={sol - 6} y={ust + i * boy + boy / 2 + 4} textAnchor="end" className="g-yazi">{e}</text>
          <text
            x={sol + i * boy + boy / 2}
            y={ust + n * boy + 8}
            textAnchor="end"
            className="g-yazi"
            transform={`rotate(-40 ${sol + i * boy + boy / 2} ${ust + n * boy + 8})`}
          >
            {e}
          </text>
        </g>
      ))}
      {tur === 'karisiklik' && (
        <text x={10} y={ust + (boy * n) / 2} textAnchor="middle" className="g-eksen" transform={`rotate(-90 10 ${ust + (boy * n) / 2})`}>{en ? 'Actual →' : 'Gerçek →'}</text>
      )}
    </svg>
  );
}

function Sacilim({ noktalar, xAd, yAd }: { noktalar: [number, number][]; xAd: string; yAd: string }) {
  const sol = 44, alt = 40, ust = 12, sag = 12;
  const xs = noktalar.map((p) => p[0]), ys = noktalar.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const X = (v: number) => sol + ((v - x0) / (x1 - x0 || 1)) * (W - sol - sag);
  const Y = (v: number) => ust + (1 - (v - y0) / (y1 - y0 || 1)) * (H - ust - alt);
  // En küçük kareler doğrusu
  const n = xs.length, mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  const b = xs.reduce((a, x, i) => a + (x - mx) * (ys[i] - my), 0) / (xs.reduce((a, x) => a + (x - mx) ** 2, 0) || 1);
  const a = my - b * mx;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="grafik-svg">
      <line x1={sol} x2={W - sag} y1={H - alt} y2={H - alt} className="g-izgara" />
      <line x1={sol} x2={sol} y1={ust} y2={H - alt} className="g-izgara" />
      {noktalar.map(([x, y], i) => <circle key={i} cx={X(x)} cy={Y(y)} r="3.2" className="g-nokta" style={s(i % 40)} />)}
      <line x1={X(x0)} y1={Y(a + b * x0)} x2={X(x1)} y2={Y(a + b * x1)} className="g-dogru" />
      <text x={sol} y={H - alt + 16} className="g-yazi">{kisa(x0)}</text>
      <text x={W - sag} y={H - alt + 16} textAnchor="end" className="g-yazi">{kisa(x1)}</text>
      <text x={sol - 6} y={Y(y0)} textAnchor="end" className="g-yazi">{kisa(y0)}</text>
      <text x={sol - 6} y={Y(y1) + 8} textAnchor="end" className="g-yazi">{kisa(y1)}</text>
      <text x={(W + sol) / 2} y={H - 6} textAnchor="middle" className="g-eksen">{xAd}</text>
      <text x={12} y={(H - alt) / 2} textAnchor="middle" className="g-eksen" transform={`rotate(-90 12 ${(H - alt) / 2})`}>{yAd}</text>
    </svg>
  );
}

export default function Grafik({ veri, dil = 'tr' }: { veri: GrafikVerisi; dil?: 'tr' | 'en' }) {
  const en = dil === 'en';
  let govde: React.ReactNode;
  switch (veri.tur) {
    case 'cubuk':
      govde = <Cubuk {...veri} />;
      break;
    case 'histogram':
      govde = (
        <Cubuk
          etiketler={veri.kutular.map((k) => kisa(k.bas))}
          degerler={veri.kutular.map((k) => k.sayi)}
          xAd={veri.ad}
          yAd={en ? 'count' : 'adet'}
        />
      );
      break;
    case 'isi':
      govde = <Matris etiketler={veri.etiketler} matris={veri.matris} tur="isi" en={en} />;
      break;
    case 'karisiklik':
      govde = <Matris etiketler={veri.siniflar} matris={veri.matris} tur="karisiklik" en={en} />;
      break;
    default:
      govde = <Sacilim {...veri} />;
  }
  return (
    <figure className="grafik">
      <figcaption>{veri.baslik}</figcaption>
      {govde}
    </figure>
  );
}
