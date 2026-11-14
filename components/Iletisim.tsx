import { METIN, type Dil } from '@/lib/dil';
import type { Baglanti } from '@/lib/tipler';
import Ikon from './Ikon';

export default function Iletisim({ baglantilar, dil = 'tr' }: { baglantilar: Baglanti[]; dil?: Dil }) {
  const t = METIN[dil];
  return (
    <footer className="iletisim" id="iletisim" data-tema="acik">
      <div className="kap iletisim-ic">
        <p className="kucuk-baslik" data-belir="">{t.iletisimSoru}</p>
        <h2 className="dev-baslik" data-belir="">
          {t.iletisimBaslik}<span className="vurgu-nokta">.</span>
        </h2>
        <div className="dugmeler" data-belir="">
          {baglantilar.map((b, i) => (
            <a
              key={`${b.ad}-${i}`}
              className={`dugme${i === 0 ? ' dugme-ana' : ''}`}
              href={b.url || '#'}
              {...(b.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
            >
              <Ikon tip={b.ikon} ozel={b.ozelIkon} />
              {dil === 'en' && b.adEn?.trim() ? b.adEn : b.ad}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
