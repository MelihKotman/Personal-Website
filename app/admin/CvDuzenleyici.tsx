'use client';

import { useRef, useState } from 'react';
import type { CvAnahtarDeger, CvDili, CvVerisi } from '@/lib/tipler';

type Dil = 'tr' | 'en';

function Alan({ etiket, ipucu, children }: { etiket: string; ipucu?: string; children: React.ReactNode }) {
  return (
    <label className="ap-alan">
      <span className="ap-etiket">{etiket}</span>
      {children}
      {ipucu && <span className="ap-ipucu">{ipucu}</span>}
    </label>
  );
}

/** Her satırı bir madde olan metin kutusu; yazarken boş satırlar kaybolmasın diye odak kaybında işlenir. */
function SatirAlani({ deger, onChange, rows = 4 }: { deger: string[]; onChange: (v: string[]) => void; rows?: number }) {
  const [metin, setMetin] = useState(deger.join('\n'));
  return (
    <textarea
      rows={rows}
      value={metin}
      onChange={(e) => setMetin(e.target.value)}
      onBlur={() => onChange(metin.split('\n').map((x) => x.trim()).filter(Boolean))}
    />
  );
}

/** Açılır kartlı liste: ekleme, silme, yukarı/aşağı taşıma. Kartlara kalıcı anahtar verilir. */
function Kartlar<T>({
  baslik, ipucu, liste, onChange, bos, ozet, govde, ekleAdi,
}: {
  baslik: string;
  ipucu?: string;
  liste: T[];
  onChange: (l: T[]) => void;
  bos: () => T;
  ozet: (o: T) => string;
  govde: (o: T, degistir: (yeni: T) => void) => React.ReactNode;
  ekleAdi: string;
}) {
  const sayac = useRef(liste.length);
  const [anahtarlar, setAnahtarlar] = useState<number[]>(() => liste.map((_, i) => i));
  const ks = anahtarlar.length === liste.length ? anahtarlar : liste.map((_, i) => i);

  function tasi(i: number, yon: -1 | 1) {
    const j = i + yon;
    if (j < 0 || j >= liste.length) return;
    const l = [...liste];
    const k = [...ks];
    [l[i], l[j]] = [l[j], l[i]];
    [k[i], k[j]] = [k[j], k[i]];
    setAnahtarlar(k);
    onChange(l);
  }

  return (
    <fieldset className="ap-grup">
      <legend>{baslik}</legend>
      {ipucu && <p className="ap-ipucu">{ipucu}</p>}
      <div className="ap-ol-liste">
        {liste.map((o, i) => (
          <details key={ks[i]} className="ap-ol" open={!ozet(o).trim()}>
            <summary className="ap-ol-ozet">
              <span className="ap-ol-baslik">{ozet(o).trim() || 'Yeni kayıt'}</span>
            </summary>
            <div className="ap-ol-govde">
              {govde(o, (yeni) => onChange(liste.map((x, j) => (j === i ? yeni : x))))}
              <div className="ap-ol-alt">
                <button type="button" className="ap-dugme" disabled={i === 0} onClick={() => tasi(i, -1)}>↑ Yukarı</button>
                <button type="button" className="ap-dugme" disabled={i === liste.length - 1} onClick={() => tasi(i, 1)}>↓ Aşağı</button>
                <button
                  type="button"
                  className="ap-dugme ap-dugme-tehlike"
                  onClick={() => {
                    setAnahtarlar(ks.filter((_, j) => j !== i));
                    onChange(liste.filter((_, j) => j !== i));
                  }}
                >
                  Sil
                </button>
              </div>
            </div>
          </details>
        ))}
      </div>
      <div>
        <button
          type="button"
          className="ap-dugme"
          onClick={() => {
            setAnahtarlar([...ks, sayac.current++]);
            onChange([...liste, bos()]);
          }}
        >
          + {ekleAdi}
        </button>
      </div>
    </fieldset>
  );
}

function AnahtarDegerKartlari({
  baslik, ipucu, liste, onChange,
}: { baslik: string; ipucu?: string; liste: CvAnahtarDeger[]; onChange: (l: CvAnahtarDeger[]) => void }) {
  return (
    <Kartlar<CvAnahtarDeger>
      baslik={baslik}
      ipucu={ipucu}
      liste={liste}
      onChange={onChange}
      bos={() => ({ ad: '', deger: '' })}
      ozet={(o) => o.ad}
      ekleAdi="Satır ekle"
      govde={(o, d) => (
        <>
          <Alan etiket="Başlık"><input value={o.ad} onChange={(e) => d({ ...o, ad: e.target.value })} /></Alan>
          <Alan etiket="Değer"><textarea rows={2} value={o.deger} onChange={(e) => d({ ...o, deger: e.target.value })} /></Alan>
        </>
      )}
    />
  );
}

export default function CvDuzenleyici({ cv, onKaydet }: { cv: CvVerisi; onKaydet: (c: CvVerisi) => void }) {
  const [c, setC] = useState<CvVerisi>(cv);
  const [dil, setDil] = useState<Dil>('tr');
  const l = c[dil];
  const dd = <K extends keyof CvDili>(k: K, v: CvDili[K]) => setC((o) => ({ ...o, [dil]: { ...o[dil], [k]: v } }));
  const bolum = (k: keyof CvDili['bolumler'], v: string) => dd('bolumler', { ...l.bolumler, [k]: v });
  const il = <K extends keyof CvVerisi['iletisim']>(k: K, v: string) => setC((o) => ({ ...o, iletisim: { ...o.iletisim, [k]: v } }));

  const BOLUMLER: [keyof CvDili['bolumler'], string][] = [
    ['ozet', 'Özet'], ['egitim', 'Eğitim'], ['deneyim', 'Deneyim'], ['proje', 'Projeler'],
    ['yayin', 'Yayınlar'], ['yetkinlik', 'Yetkinlikler'], ['diger', 'Diğer'],
  ];

  return (
    <form
      className="ap-form ap-profil"
      onSubmit={(e) => { e.preventDefault(); onKaydet(c); }}
    >
      <p className="ap-ipucu">
        /cv sayfasının içeriği. Metinler LaTeX CV&apos;nle aynı kalsın; burada yaptığın değişiklik yalnızca sitedeki CV&apos;yi etkiler,
        PDF dosyasını (Profil sekmesindeki özgeçmiş) değiştirmez. Her bölümü kart olarak açıp düzenle, sonra en alttan Kaydet.
      </p>

      <fieldset className="ap-grup">
        <legend>İletişim (iki dilde ortak)</legend>
        <div className="ap-iki">
          <Alan etiket="Konum"><input value={c.iletisim.konum} onChange={(e) => il('konum', e.target.value)} /></Alan>
          <Alan etiket="E-posta"><input type="email" value={c.iletisim.eposta} onChange={(e) => il('eposta', e.target.value)} /></Alan>
        </div>
        <div className="ap-iki">
          <Alan etiket="GitHub"><input value={c.iletisim.github} onChange={(e) => il('github', e.target.value)} /></Alan>
          <Alan etiket="LinkedIn"><input value={c.iletisim.linkedin} onChange={(e) => il('linkedin', e.target.value)} /></Alan>
        </div>
      </fieldset>

      <nav className="ap-sekmeler" aria-label="CV dili">
        {(['tr', 'en'] as Dil[]).map((d) => (
          <button key={d} type="button" className={dil === d ? 'secili' : ''} aria-pressed={dil === d} onClick={() => setDil(d)}>
            {d === 'tr' ? 'Türkçe CV' : 'English CV'}
          </button>
        ))}
      </nav>

      {/* key={dil}: dil değişince alt bileşenlerin yerel durumu (kart anahtarları, satır kutuları) sıfırlanır */}
      <div key={dil} className="ap-form">
        <fieldset className="ap-grup">
          <legend>Üst bilgi</legend>
          <Alan etiket={dil === 'tr' ? 'Unvan' : 'Title'}><input value={l.unvan} onChange={(e) => dd('unvan', e.target.value)} /></Alan>
          <Alan etiket={dil === 'tr' ? 'Özet' : 'Summary'}><textarea rows={4} value={l.ozet} onChange={(e) => dd('ozet', e.target.value)} /></Alan>
        </fieldset>

        <fieldset className="ap-grup">
          <legend>Bölüm başlıkları</legend>
          <div className="ap-iki">
            {BOLUMLER.map(([k, ad]) => (
              <Alan key={k} etiket={ad}><input value={l.bolumler[k]} onChange={(e) => bolum(k, e.target.value)} /></Alan>
            ))}
          </div>
        </fieldset>

        <Kartlar<CvDili['egitim'][number]>
          baslik="Eğitim"
          liste={l.egitim}
          onChange={(v) => dd('egitim', v)}
          bos={() => ({ kurum: '', donem: '', aciklama: '' })}
          ozet={(o) => o.kurum}
          ekleAdi="Eğitim ekle"
          govde={(o, d) => (
            <>
              <div className="ap-ol-satir">
                <Alan etiket="Kurum / bölüm"><input value={o.kurum} onChange={(e) => d({ ...o, kurum: e.target.value })} /></Alan>
                <Alan etiket="Dönem"><input value={o.donem} onChange={(e) => d({ ...o, donem: e.target.value })} placeholder="2022 – 2026" /></Alan>
              </div>
              <Alan etiket="Açıklama"><textarea rows={2} value={o.aciklama} onChange={(e) => d({ ...o, aciklama: e.target.value })} /></Alan>
            </>
          )}
        />

        <Kartlar<CvDili['deneyim'][number]>
          baslik="Deneyim"
          liste={l.deneyim}
          onChange={(v) => dd('deneyim', v)}
          bos={() => ({ baslik: '', kurum: '', donem: '', maddeler: [] })}
          ozet={(o) => [o.baslik, o.kurum].filter(Boolean).join(' — ')}
          ekleAdi="Deneyim ekle"
          govde={(o, d) => (
            <>
              <div className="ap-ol-satir">
                <Alan etiket="Pozisyon"><input value={o.baslik} onChange={(e) => d({ ...o, baslik: e.target.value })} /></Alan>
                <Alan etiket="Kurum"><input value={o.kurum} onChange={(e) => d({ ...o, kurum: e.target.value })} /></Alan>
              </div>
              <Alan etiket="Dönem"><input value={o.donem} onChange={(e) => d({ ...o, donem: e.target.value })} /></Alan>
              <Alan etiket="Maddeler" ipucu="Her satır bir madde. Kutudan çıkınca işlenir.">
                <SatirAlani deger={o.maddeler} onChange={(m) => d({ ...o, maddeler: m })} />
              </Alan>
            </>
          )}
        />

        <Kartlar<CvDili['proje'][number]>
          baslik="Projeler"
          liste={l.proje}
          onChange={(v) => dd('proje', v)}
          bos={() => ({ ad: '', teknolojiler: '', maddeler: [] })}
          ozet={(o) => o.ad}
          ekleAdi="Proje ekle"
          govde={(o, d) => (
            <>
              <div className="ap-ol-satir">
                <Alan etiket="Proje adı"><input value={o.ad} onChange={(e) => d({ ...o, ad: e.target.value })} /></Alan>
                <Alan etiket="Teknolojiler"><input value={o.teknolojiler} onChange={(e) => d({ ...o, teknolojiler: e.target.value })} /></Alan>
              </div>
              <Alan etiket="Maddeler" ipucu="Her satır bir madde. Kutudan çıkınca işlenir.">
                <SatirAlani deger={o.maddeler} onChange={(m) => d({ ...o, maddeler: m })} />
              </Alan>
            </>
          )}
        />

        <Kartlar<CvDili['yayin'][number]>
          baslik="Yayınlar"
          ipucu="Yazarlarda kendi adın otomatik kalın yazılır."
          liste={l.yayin}
          onChange={(v) => dd('yayin', v)}
          bos={() => ({ yazarlar: '', baslik: '', yer: '', kimlik: { etiket: 'DOI', deger: '' }, tur: '' })}
          ozet={(o) => o.baslik}
          ekleAdi="Yayın ekle"
          govde={(o, d) => (
            <>
              <Alan etiket="Yazarlar"><input value={o.yazarlar} onChange={(e) => d({ ...o, yazarlar: e.target.value })} /></Alan>
              <Alan etiket="Başlık"><input value={o.baslik} onChange={(e) => d({ ...o, baslik: e.target.value })} /></Alan>
              <div className="ap-ol-satir">
                <Alan etiket="Yayın yeri"><input value={o.yer} onChange={(e) => d({ ...o, yer: e.target.value })} /></Alan>
                <Alan etiket="Tür"><input value={o.tur} onChange={(e) => d({ ...o, tur: e.target.value })} /></Alan>
              </div>
              <div className="ap-ol-satir">
                <Alan etiket="Kimlik etiketi" ipucu="DOI, ISBN…">
                  <input value={o.kimlik.etiket} onChange={(e) => d({ ...o, kimlik: { ...o.kimlik, etiket: e.target.value } })} />
                </Alan>
                <Alan etiket="Kimlik değeri">
                  <input value={o.kimlik.deger} onChange={(e) => d({ ...o, kimlik: { ...o.kimlik, deger: e.target.value } })} />
                </Alan>
              </div>
              <Alan etiket="Kimlik bağlantısı (isteğe bağlı)">
                <input
                  type="url"
                  value={o.kimlik.url ?? ''}
                  onChange={(e) => d({ ...o, kimlik: { ...o.kimlik, url: e.target.value || undefined } })}
                  placeholder="https://…"
                />
              </Alan>
            </>
          )}
        />

        <AnahtarDegerKartlari baslik="Yetkinlikler" liste={l.yetkinlik} onChange={(v) => dd('yetkinlik', v)} />
        <AnahtarDegerKartlari baslik="Diğer" ipucu="Diller, topluluklar, ödüller gibi serbest başlıklı satırlar." liste={l.diger} onChange={(v) => dd('diger', v)} />
      </div>

      <div className="ap-form-dugmeler">
        <button type="submit" className="ap-dugme ap-dugme-ana">CV&apos;yi kaydet</button>
      </div>
    </form>
  );
}
