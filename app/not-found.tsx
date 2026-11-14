'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { SAYFA_ADLARI, YOLLAR, dilYolu, type SayfaAnahtari } from '@/lib/dil';

const ANAHTARLAR: SayfaAnahtari[] = ['ana', 'projeler', 'yayinlar', 'hakkimda'];
const KLASOR: Record<'tr' | 'en', Record<SayfaAnahtari, string>> = {
  tr: { ana: '~', projeler: 'projeler', yayinlar: 'yayinlar', hakkimda: 'hakkimda', cv: 'cv' },
  en: { ana: '~', projeler: 'projects', yayinlar: 'publications', hakkimda: 'about', cv: 'cv' },
};

export default function BulunamadiSayfasi() {
  const yol = usePathname() ?? '/';
  const dil = dilYolu(yol);
  const en = dil === 'en';
  const router = useRouter();
  const [yazilan, setYazilan] = useState('');
  const [girdi, setGirdi] = useState('');
  const [mesaj, setMesaj] = useState('');
  const alan = useRef<HTMLInputElement>(null);
  const komut = `cd ${yol}`;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setYazilan(komut); return; }
    let i = 0;
    const id = setInterval(() => {
      i++;
      setYazilan(komut.slice(0, i));
      if (i >= komut.length) clearInterval(id);
    }, 45);
    return () => clearInterval(id);
  }, [komut]);

  function git(e: React.FormEvent) {
    e.preventDefault();
    const k = girdi.trim().toLowerCase().replace(/^cd\s+/, '').replace(/\/$/, '');
    const hedef = ANAHTARLAR.find((a) => KLASOR[dil][a] === k || KLASOR.tr[a] === k || KLASOR.en[a] === k || (a === 'ana' && ['', '..', '/', 'home'].includes(k)));
    if (hedef) router.push(YOLLAR[dil][hedef]);
    else setMesaj(en ? `cd: no such directory: ${k}` : `cd: böyle bir klasör yok: ${k}`);
    setGirdi('');
  }

  const bitti = yazilan === komut;

  return (
    <main className="bulunamadi" data-tema="koyu">
      <div className="kap bulunamadi-ic">
        <Link href={YOLLAR[dil].ana} className="logo bulunamadi-logo"><span className="logo-kare" aria-hidden="true" /> M—K</Link>
        <h1 className="bulunamadi-kod" aria-label="404">4<span className="vurgu-yazi">0</span>4</h1>
        <div className="terminal bulunamadi-terminal" onClick={() => alan.current?.focus()}>
          <div className="terminal-ust" aria-hidden="true">
            <span /><span /><span />
            <span className="terminal-ad">melih — zsh</span>
          </div>
          <div className="terminal-ekran">
            <div className="t-satir t-komut"><span className="t-istem">melih@baibu:~$</span>{yazilan}{!bitti && <span className="t-imlec" />}</div>
            {bitti && (
              <>
                <div className="t-satir t-cikti"><span className="t-hata">zsh: {en ? 'no such file or directory' : 'böyle bir dosya ya da klasör yok'}: {yol}</span></div>
                <div className="t-satir t-soluk">{en ? 'The page you are looking for has moved, or never existed. Try one of these:' : 'Aradığın sayfa taşınmış ya da hiç var olmamış. Şunlardan birini dene:'}</div>
                <div className="t-satir t-komut"><span className="t-istem">melih@baibu:~$</span>ls</div>
                <div className="t-satir t-cikti">
                  <span className="t-ls">
                    {ANAHTARLAR.map((a) => (
                      <Link key={a} href={YOLLAR[dil][a]}>{a === 'ana' ? '~/' : `${KLASOR[dil][a]}/`}</Link>
                    ))}
                  </span>
                </div>
                {mesaj && <div className="t-satir t-cikti"><span className="t-hata">{mesaj}</span></div>}
                <form className="t-satir t-komut" onSubmit={git}>
                  <label className="t-istem" htmlFor="kayip-girdi">melih@baibu:~$</label>
                  <input
                    id="kayip-girdi"
                    ref={alan}
                    autoFocus
                    value={girdi}
                    onChange={(e) => setGirdi(e.target.value)}
                    placeholder={en ? 'cd projects' : 'cd projeler'}
                    autoComplete="off"
                    spellCheck={false}
                  />
                </form>
              </>
            )}
          </div>
        </div>
        <Link href={YOLLAR[dil].ana} className="dugme dugme-vurgu">{en ? `← ${SAYFA_ADLARI.en.ana}` : `← ${SAYFA_ADLARI.tr.ana}`}</Link>
      </div>
    </main>
  );
}
