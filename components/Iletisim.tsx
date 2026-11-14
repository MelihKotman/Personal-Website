import type { Baglanti } from '@/lib/tipler';
import Ikon from './Ikon';

export default function Iletisim({ baglantilar }: { baglantilar: Baglanti[] }) {
  return (
    <footer className="iletisim">
      <div className="kap iletisim-ic">
        <h2 className="dev-baslik">
          İletişime<br />geçelim<span className="vurgu-nokta">.</span>
        </h2>
        <div className="dugmeler">
          {baglantilar.map((b, i) => (
            <a
              key={`${b.ad}-${i}`}
              className={`dugme${i === 0 ? ' dugme-ana' : ''}`}
              href={b.url || '#'}
              {...(b.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              <Ikon tip={b.ikon} ozel={b.ozelIkon} />
              {b.ad}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
