import { ImageResponse } from 'next/og';
import { siteOku } from '@/lib/icerik';

// Bağlantı LinkedIn, WhatsApp vb. yerlerde paylaşılınca görünen önizleme görseli.
export const alt = 'Melih Yiğit Kotman';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function Gorsel() {
  const site = siteOku();
  const hucreler = Array.from({ length: 12 * 5 }, (_, i) => {
    const v = Math.sin(i * 12.9898) * 43758.5453;
    return [0.12, 0.3, 0.55, 0.8, 1][Math.floor((v - Math.floor(v)) * 5)];
  });
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: '#0B0B0C', color: '#FFFFFF', padding: 72 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: 30 }}>
          <div style={{ width: 26, height: 26, background: '#5B8CFF' }} />
          <span>{site.kisaltma}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 48 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1, letterSpacing: -2 }}>{site.ad}</div>
            <div style={{ display: 'flex', fontSize: 32, color: '#BDBDBD' }}>{`${site.unvan} · ${site.kurum}`}</div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', width: 12 * 22, flexShrink: 0, gap: 4 }}>
            {hucreler.map((o, i) => <div key={i} style={{ width: 18, height: 18, background: '#5B8CFF', opacity: o }} />)}
          </div>
        </div>
      </div>
    ),
    size,
  );
}
