'use client';

import { useEffect, useRef, useState } from 'react';
import {
  GORSEL_TIPLERI, IKON_TIPLERI, YAYIN_TURLERI,
  type Baglanti, type GorselTipi, type Icerik, type IkonTipi, type Proje, type Site, type Yayin,
} from '@/lib/tipler';
import { CizimGorsel } from '@/components/Gorsel';
import Ikon from '@/components/Ikon';

type Sekme = 'yayinlar' | 'projeler' | 'profil';

const BOS_YAYIN: Yayin = {
  id: '', tur: 'Konferans bildirisi', baslik: '', yazarlar: 'M. Y. Kotman', yer: '', yayinevi: '',
  yil: String(new Date().getFullYear()), doi: '', pdf: '', gorsel: '', gorselTipi: 'makale', anaSayfada: true,
};
const BOS_PROJE: Proje = {
  id: '', baslik: '', kategori: '', ozet: '', aciklama: '', teknolojiler: [], github: '', demo: '',
  gorsel: '', gorselTipi: 'enerji', anaSayfada: false,
};

function kimlikUret(baslik: string) {
  const kok = baslik
    .toLowerCase()
    .replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
    .normalize('NFKD').replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return `${kok || 'kayit'}-${Date.now().toString(36).slice(-4)}`;
}

async function dosyaYukle(dosya: File): Promise<string> {
  const form = new FormData();
  form.append('dosya', dosya);
  const yanit = await fetch('/api/admin/yukle', { method: 'POST', body: form });
  const veri = await yanit.json();
  if (!yanit.ok) throw new Error(veri.hata || 'Yüklenemedi');
  return veri.yol as string;
}

/* ------------------------------------------------------------------ */

export default function AdminPanel() {
  const [icerik, setIcerik] = useState<Icerik | null>(null);
  const [hata, setHata] = useState('');
  const [sekme, setSekme] = useState<Sekme>('yayinlar');
  const [durum, setDurum] = useState<{ metin: string; tur: 'iyi' | 'kotu' } | null>(null);
  const zamanlayici = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetch('/api/admin/icerik')
      .then((y) => (y.ok ? y.json() : Promise.reject(new Error(`${y.status}`))))
      .then(setIcerik)
      .catch(() => setHata('İçerik okunamadı. Sunucunun "npm run dev" ile çalıştığından emin ol.'));
  }, []);

  function bildir(metin: string, tur: 'iyi' | 'kotu' = 'iyi') {
    setDurum({ metin, tur });
    if (zamanlayici.current) clearTimeout(zamanlayici.current);
    zamanlayici.current = setTimeout(() => setDurum(null), 2600);
  }

  async function kaydet<K extends keyof Icerik>(koleksiyon: K, veri: Icerik[K]) {
    const onceki = icerik;
    setIcerik((v) => (v ? { ...v, [koleksiyon]: veri } : v));
    try {
      const yanit = await fetch('/api/admin/icerik', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ koleksiyon, veri }),
      });
      if (!yanit.ok) throw new Error();
      bildir('Kaydedildi');
    } catch {
      setIcerik(onceki);
      bildir('Kaydedilemedi', 'kotu');
    }
  }

  if (hata) return <div className="ap"><p className="ap-hata">{hata}</p></div>;
  if (!icerik) return <div className="ap"><p className="ap-bilgi">Yükleniyor…</p></div>;

  return (
    <div className="ap">
      <header className="ap-ust">
        <div>
          <h1>Yönetim paneli</h1>
          <p className="ap-bilgi">Değişiklikler anında <code>content/</code> klasörüne yazılır. Yayına almak için kodu GitHub&apos;a gönder.</p>
        </div>
        <a className="ap-dugme" href="/" target="_blank" rel="noopener noreferrer">Siteyi aç</a>
      </header>

      <nav className="ap-sekmeler" aria-label="Bölümler">
        {([
          ['yayinlar', `Yayınlar (${icerik.yayinlar.length})`],
          ['projeler', `Projeler (${icerik.projeler.length})`],
          ['profil', 'Profil ve bağlantılar'],
        ] as [Sekme, string][]).map(([s, ad]) => (
          <button key={s} type="button" className={sekme === s ? 'secili' : ''} aria-pressed={sekme === s} onClick={() => setSekme(s)}>
            {ad}
          </button>
        ))}
      </nav>

      {sekme === 'yayinlar' && (
        <KayitBolumu<Yayin>
          key="yayinlar"
          kayitlar={icerik.yayinlar}
          bos={BOS_YAYIN}
          yeniEtiket="Yeni yayın ekle"
          altBilgi={(y) => [y.tur, y.yil, y.yer].filter(Boolean).join(' · ')}
          onDegis={(v) => kaydet('yayinlar', v)}
          Form={YayinFormu}
        />
      )}
      {sekme === 'projeler' && (
        <KayitBolumu<Proje>
          key="projeler"
          kayitlar={icerik.projeler}
          bos={BOS_PROJE}
          yeniEtiket="Yeni proje ekle"
          altBilgi={(p) => [p.kategori, p.ozet].filter(Boolean).join(' · ')}
          onDegis={(v) => kaydet('projeler', v)}
          Form={ProjeFormu}
        />
      )}
      {sekme === 'profil' && <ProfilFormu site={icerik.site} onKaydet={(s) => kaydet('site', s)} />}

      {durum && <div className={`ap-bildirim ${durum.tur}`} role="status">{durum.metin}</div>}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Yayın ve proje listeleri                                            */

type KayitTabani = { id: string; baslik: string; anaSayfada: boolean };
type FormProps<T> = { deger: T; onKaydet: (t: T) => void; onIptal: () => void };

function KayitBolumu<T extends KayitTabani>({
  kayitlar, bos, yeniEtiket, altBilgi, onDegis, Form,
}: {
  kayitlar: T[];
  bos: T;
  yeniEtiket: string;
  altBilgi: (t: T) => string;
  onDegis: (yeni: T[]) => void;
  Form: (p: FormProps<T>) => React.ReactElement;
}) {
  const [duzenlenen, setDuzenlenen] = useState<T | null>(null);
  const yeniMi = duzenlenen !== null && !kayitlar.some((k) => k.id === duzenlenen.id);
  const anaSayfadaSayisi = kayitlar.filter((k) => k.anaSayfada).length;

  function tasi(i: number, yon: -1 | 1) {
    const j = i + yon;
    if (j < 0 || j >= kayitlar.length) return;
    const yeni = [...kayitlar];
    [yeni[i], yeni[j]] = [yeni[j], yeni[i]];
    onDegis(yeni);
  }

  function formuKaydet(t: T) {
    if (!t.baslik.trim()) return;
    const kayit = { ...t, id: t.id || kimlikUret(t.baslik) };
    const varMi = kayitlar.some((k) => k.id === kayit.id);
    onDegis(varMi ? kayitlar.map((k) => (k.id === kayit.id ? kayit : k)) : [kayit, ...kayitlar]);
    setDuzenlenen(null);
  }

  function sil(t: T) {
    if (!window.confirm(`"${t.baslik}" silinsin mi? Bu geri alınamaz.`)) return;
    onDegis(kayitlar.filter((k) => k.id !== t.id));
    if (duzenlenen?.id === t.id) setDuzenlenen(null);
  }

  return (
    <div className="ap-govde">
      <section className="ap-liste" aria-label="Kayıtlar">
        <div className="ap-liste-ust">
          <p className="ap-bilgi">Ana sayfada {anaSayfadaSayisi} kayıt görünüyor. Sıra, sitedeki sırayla aynı.</p>
          <button type="button" className="ap-dugme ap-dugme-ana" onClick={() => setDuzenlenen({ ...bos })}>
            + {yeniEtiket}
          </button>
        </div>
        {kayitlar.length === 0 && <p className="ap-bos">Henüz kayıt yok.</p>}
        <ol>
          {kayitlar.map((k, i) => (
            <li key={k.id} className={duzenlenen?.id === k.id ? 'secili' : ''}>
              <div className="ap-sira">
                <button type="button" onClick={() => tasi(i, -1)} disabled={i === 0} aria-label={`${k.baslik}: yukarı taşı`}>↑</button>
                <button type="button" onClick={() => tasi(i, 1)} disabled={i === kayitlar.length - 1} aria-label={`${k.baslik}: aşağı taşı`}>↓</button>
              </div>
              <div className="ap-kayit-metin">
                <span className="ap-kayit-baslik">{k.baslik || '(başlıksız)'}</span>
                <span className="ap-bilgi">{altBilgi(k)}</span>
              </div>
              <label className="ap-anahtar">
                <input
                  type="checkbox"
                  checked={k.anaSayfada}
                  onChange={(e) => onDegis(kayitlar.map((x) => (x.id === k.id ? { ...x, anaSayfada: e.target.checked } : x)))}
                />
                <span>Ana sayfada</span>
              </label>
              <div className="ap-kayit-dugmeler">
                <button type="button" className="ap-dugme" onClick={() => setDuzenlenen({ ...k })}>Düzenle</button>
                <button type="button" className="ap-dugme ap-dugme-tehlike" onClick={() => sil(k)}>Sil</button>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="ap-duzenleyici" aria-label="Düzenleyici">
        {duzenlenen ? (
          <>
            <h2>{yeniMi ? 'Yeni kayıt' : 'Düzenle'}</h2>
            <Form key={duzenlenen.id || 'yeni'} deger={duzenlenen} onKaydet={formuKaydet} onIptal={() => setDuzenlenen(null)} />
          </>
        ) : (
          <p className="ap-bos">Düzenlemek için soldan bir kayıt seç ya da yenisini ekle.</p>
        )}
      </section>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Ortak form parçaları                                                */

function Alan({ etiket, ipucu, children }: { etiket: string; ipucu?: string; children: React.ReactNode }) {
  return (
    <label className="ap-alan">
      <span className="ap-etiket">{etiket}</span>
      {children}
      {ipucu && <span className="ap-ipucu">{ipucu}</span>}
    </label>
  );
}

function DosyaAlani({
  etiket, deger, onChange, kabul, ipucu,
}: {
  etiket: string;
  deger: string;
  onChange: (yol: string) => void;
  kabul: string;
  ipucu?: string;
}) {
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState('');
  const resim = /\.(png|jpe?g|webp|gif|svg)$/i.test(deger);

  async function sec(e: React.ChangeEvent<HTMLInputElement>) {
    const dosya = e.target.files?.[0];
    e.target.value = '';
    if (!dosya) return;
    setYukleniyor(true);
    setHata('');
    try {
      onChange(await dosyaYukle(dosya));
    } catch (err) {
      setHata((err as Error).message);
    } finally {
      setYukleniyor(false);
    }
  }

  return (
    <div className="ap-alan">
      <span className="ap-etiket">{etiket}</span>
      <div className="ap-dosya">
        {deger && resim && <img src={deger} alt="" />}
        {deger && !resim && <a href={deger} target="_blank" rel="noopener noreferrer">{deger}</a>}
        <label className="ap-dugme">
          {yukleniyor ? 'Yükleniyor…' : deger ? 'Değiştir' : 'Dosya seç'}
          <input type="file" accept={kabul} onChange={sec} hidden />
        </label>
        {deger && <button type="button" className="ap-dugme" onClick={() => onChange('')}>Kaldır</button>}
      </div>
      {hata && <span className="ap-hata">{hata}</span>}
      {ipucu && <span className="ap-ipucu">{ipucu}</span>}
    </div>
  );
}

function GorselSecici({
  gorsel, tip, onGorsel, onTip,
}: {
  gorsel: string;
  tip: GorselTipi;
  onGorsel: (y: string) => void;
  onTip: (t: GorselTipi) => void;
}) {
  return (
    <fieldset className="ap-grup">
      <legend>Kart görseli</legend>
      <DosyaAlani
        etiket="Kendi görselin"
        deger={gorsel}
        onChange={onGorsel}
        kabul="image/*"
        ipucu="Yüklersen çizim yerine bu görünür. 400×260 oranı en iyi sonucu verir."
      />
      {!gorsel && (
        <div className="ap-alan">
          <span className="ap-etiket">Yoksa hangi çizim görünsün?</span>
          <div className="ap-cizimler" role="radiogroup" aria-label="Çizim">
            {GORSEL_TIPLERI.map((g) => (
              <button
                key={g.deger}
                type="button"
                role="radio"
                aria-checked={tip === g.deger}
                className={tip === g.deger ? 'secili' : ''}
                onClick={() => onTip(g.deger)}
                title={g.ad}
              >
                <CizimGorsel tip={g.deger} />
                <span>{g.ad}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </fieldset>
  );
}

function FormDugmeleri({ onIptal, gecerli }: { onIptal: () => void; gecerli: boolean }) {
  return (
    <div className="ap-form-dugmeler">
      <button type="submit" className="ap-dugme ap-dugme-ana" disabled={!gecerli}>Kaydet</button>
      <button type="button" className="ap-dugme" onClick={onIptal}>Vazgeç</button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Yayın formu                                                         */

function YayinFormu({ deger, onKaydet, onIptal }: FormProps<Yayin>) {
  const [y, setY] = useState<Yayin>(deger);
  const d = <K extends keyof Yayin>(k: K, v: Yayin[K]) => setY((o) => ({ ...o, [k]: v }));
  const kitap = y.tur === 'Kitap bölümü';

  return (
    <form className="ap-form" onSubmit={(e) => { e.preventDefault(); onKaydet(y); }}>
      <div className="ap-iki">
        <Alan etiket="Tür">
          <select value={y.tur} onChange={(e) => d('tur', e.target.value)}>
            {YAYIN_TURLERI.map((t) => <option key={t}>{t}</option>)}
          </select>
        </Alan>
        <Alan etiket="Yıl">
          <input value={y.yil} onChange={(e) => d('yil', e.target.value)} inputMode="numeric" />
        </Alan>
      </div>
      <Alan etiket="Başlık *">
        <input value={y.baslik} onChange={(e) => d('baslik', e.target.value)} required />
      </Alan>
      <Alan etiket="Yazarlar" ipucu="Örn. M. Y. Kotman, A. Yılmaz">
        <input value={y.yazarlar} onChange={(e) => d('yazarlar', e.target.value)} />
      </Alan>
      <Alan etiket={kitap ? 'Kitap adı' : y.tur === 'Dergi makalesi' ? 'Dergi adı' : 'Konferans adı'}>
        <input value={y.yer} onChange={(e) => d('yer', e.target.value)} />
      </Alan>
      {kitap && (
        <Alan etiket="Yayınevi">
          <input value={y.yayinevi} onChange={(e) => d('yayinevi', e.target.value)} />
        </Alan>
      )}
      <Alan etiket="DOI" ipucu="Yalnızca numara yeterli, örn. 10.1109/XXXX.2026.1234567. Bağlantıyı site kendisi kurar.">
        <input value={y.doi} onChange={(e) => d('doi', e.target.value)} placeholder="10.xxxx/xxxxx" />
      </Alan>
      <DosyaAlani etiket="PDF" deger={y.pdf} onChange={(v) => d('pdf', v)} kabul="application/pdf" ipucu="İstersen tam metni yükle; yayıncının izin verdiğinden emin ol." />
      <GorselSecici gorsel={y.gorsel} tip={y.gorselTipi} onGorsel={(v) => d('gorsel', v)} onTip={(v) => d('gorselTipi', v)} />
      <label className="ap-anahtar">
        <input type="checkbox" checked={y.anaSayfada} onChange={(e) => d('anaSayfada', e.target.checked)} />
        <span>Ana sayfada göster</span>
      </label>
      <FormDugmeleri onIptal={onIptal} gecerli={!!y.baslik.trim()} />
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Proje formu                                                         */

function ProjeFormu({ deger, onKaydet, onIptal }: FormProps<Proje>) {
  const [p, setP] = useState<Proje>(deger);
  const [teknoloji, setTeknoloji] = useState(deger.teknolojiler.join(', '));
  const d = <K extends keyof Proje>(k: K, v: Proje[K]) => setP((o) => ({ ...o, [k]: v }));

  return (
    <form
      className="ap-form"
      onSubmit={(e) => {
        e.preventDefault();
        onKaydet({ ...p, teknolojiler: teknoloji.split(',').map((t) => t.trim()).filter(Boolean) });
      }}
    >
      <div className="ap-iki">
        <Alan etiket="Başlık *">
          <input value={p.baslik} onChange={(e) => d('baslik', e.target.value)} required />
        </Alan>
        <Alan etiket="Kategori" ipucu="Örn. Enerji, Savunma, Donanım">
          <input value={p.kategori} onChange={(e) => d('kategori', e.target.value)} />
        </Alan>
      </div>
      <Alan etiket="Kısa özet" ipucu="Ana sayfadaki kartta görünen tek cümle.">
        <input value={p.ozet} onChange={(e) => d('ozet', e.target.value)} />
      </Alan>
      <Alan etiket="Açıklama" ipucu="Projeler sayfasında görünen uzun metin.">
        <textarea rows={4} value={p.aciklama} onChange={(e) => d('aciklama', e.target.value)} />
      </Alan>
      <Alan etiket="Teknolojiler" ipucu="Virgülle ayır.">
        <input value={teknoloji} onChange={(e) => setTeknoloji(e.target.value)} />
      </Alan>
      <div className="ap-iki">
        <Alan etiket="GitHub bağlantısı">
          <input type="url" value={p.github} onChange={(e) => d('github', e.target.value)} placeholder="https://github.com/…" />
        </Alan>
        <Alan etiket="Demo bağlantısı">
          <input type="url" value={p.demo} onChange={(e) => d('demo', e.target.value)} placeholder="https://…" />
        </Alan>
      </div>
      <GorselSecici gorsel={p.gorsel} tip={p.gorselTipi} onGorsel={(v) => d('gorsel', v)} onTip={(v) => d('gorselTipi', v)} />
      <label className="ap-anahtar">
        <input type="checkbox" checked={p.anaSayfada} onChange={(e) => d('anaSayfada', e.target.checked)} />
        <span>Ana sayfada göster (Öne çıkan işler)</span>
      </label>
      <FormDugmeleri onIptal={onIptal} gecerli={!!p.baslik.trim()} />
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Profil formu                                                        */

function ProfilFormu({ site, onKaydet }: { site: Site; onKaydet: (s: Site) => void }) {
  const [s, setS] = useState<Site>(site);
  const [hakkimda, setHakkimda] = useState(site.hakkimda.join('\n\n'));
  const [ilgi, setIlgi] = useState(site.ilgiAlanlari.join(', '));
  const [uygulama, setUygulama] = useState(site.uygulamaAlanlari.join(', '));
  const d = <K extends keyof Site>(k: K, v: Site[K]) => setS((o) => ({ ...o, [k]: v }));
  const virgul = (t: string) => t.split(',').map((x) => x.trim()).filter(Boolean);

  function baglantiDegis(i: number, b: Partial<Baglanti>) {
    d('baglantilar', s.baglantilar.map((x, j) => (j === i ? { ...x, ...b } : x)));
  }
  function baglantiTasi(i: number, yon: -1 | 1) {
    const j = i + yon;
    if (j < 0 || j >= s.baglantilar.length) return;
    const yeni = [...s.baglantilar];
    [yeni[i], yeni[j]] = [yeni[j], yeni[i]];
    d('baglantilar', yeni);
  }

  return (
    <form
      className="ap-form ap-profil"
      onSubmit={(e) => {
        e.preventDefault();
        onKaydet({
          ...s,
          hakkimda: hakkimda.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
          ilgiAlanlari: virgul(ilgi),
          uygulamaAlanlari: virgul(uygulama),
        });
      }}
    >
      <fieldset className="ap-grup">
        <legend>Kimlik</legend>
        <div className="ap-iki">
          <Alan etiket="Ad soyad"><input value={s.ad} onChange={(e) => d('ad', e.target.value)} /></Alan>
          <Alan etiket="Kısaltma (sol üstteki logo)"><input value={s.kisaltma} onChange={(e) => d('kisaltma', e.target.value)} /></Alan>
        </div>
        <div className="ap-iki">
          <Alan etiket="Unvan"><input value={s.unvan} onChange={(e) => d('unvan', e.target.value)} /></Alan>
          <Alan etiket="Kurum"><input value={s.kurum} onChange={(e) => d('kurum', e.target.value)} /></Alan>
        </div>
        <DosyaAlani etiket="Portre fotoğrafı" deger={s.portre} onChange={(v) => d('portre', v)} kabul="image/*" />
        <DosyaAlani etiket="Özgeçmiş (PDF)" deger={s.ozgecmis} onChange={(v) => d('ozgecmis', v)} kabul="application/pdf" />
      </fieldset>

      <fieldset className="ap-grup">
        <legend>Metinler</legend>
        <Alan etiket="Kısaca (ana sayfa)"><textarea rows={3} value={s.kisaca} onChange={(e) => d('kisaca', e.target.value)} /></Alan>
        <Alan etiket="Hakkımda" ipucu="Paragrafları boş bir satırla ayır. İlk paragraf büyük yazılır.">
          <textarea rows={7} value={hakkimda} onChange={(e) => setHakkimda(e.target.value)} />
        </Alan>
        <div className="ap-iki">
          <Alan etiket="Bölüm"><input value={s.egitim.bolum} onChange={(e) => d('egitim', { ...s.egitim, bolum: e.target.value })} /></Alan>
          <Alan etiket="Dönem"><input value={s.egitim.donem} onChange={(e) => d('egitim', { ...s.egitim, donem: e.target.value })} /></Alan>
        </div>
        <Alan etiket="Okul"><input value={s.egitim.okul} onChange={(e) => d('egitim', { ...s.egitim, okul: e.target.value })} /></Alan>
        <Alan etiket="İlgi alanları" ipucu="Virgülle ayır."><input value={ilgi} onChange={(e) => setIlgi(e.target.value)} /></Alan>
        <Alan etiket="Uygulama alanları" ipucu="Virgülle ayır."><input value={uygulama} onChange={(e) => setUygulama(e.target.value)} /></Alan>
      </fieldset>

      <fieldset className="ap-grup">
        <legend>Araçlar (Hakkımda sayfası)</legend>
        {s.araclar.map((a, i) => (
          <div key={i} className="ap-satir">
            <input aria-label="Grup adı" value={a.baslik} onChange={(e) => d('araclar', s.araclar.map((x, j) => (j === i ? { ...x, baslik: e.target.value } : x)))} placeholder="Grup adı" />
            <input aria-label="Araçlar" className="ap-genis" value={a.icerik} onChange={(e) => d('araclar', s.araclar.map((x, j) => (j === i ? { ...x, icerik: e.target.value } : x)))} placeholder="Virgülle ayrılmış araçlar" />
            <button type="button" className="ap-dugme ap-dugme-tehlike" onClick={() => d('araclar', s.araclar.filter((_, j) => j !== i))}>Sil</button>
          </div>
        ))}
        <button type="button" className="ap-dugme" onClick={() => d('araclar', [...s.araclar, { baslik: '', icerik: '' }])}>+ Grup ekle</button>
      </fieldset>

      <fieldset className="ap-grup">
        <legend>GitHub ve Kaggle kutuları (ana sayfa)</legend>
        <div className="ap-iki">
          <Alan etiket="GitHub kullanıcı adı"><input value={s.github.kullanici} onChange={(e) => d('github', { ...s.github, kullanici: e.target.value })} /></Alan>
          <Alan etiket="GitHub profil bağlantısı"><input type="url" value={s.github.url} onChange={(e) => d('github', { ...s.github, url: e.target.value })} /></Alan>
        </div>
        <div className="ap-iki">
          <Alan etiket="Kaggle kullanıcı adı"><input value={s.kaggle.kullanici} onChange={(e) => d('kaggle', { ...s.kaggle, kullanici: e.target.value })} /></Alan>
          <Alan etiket="Kaggle profil bağlantısı"><input type="url" value={s.kaggle.url} onChange={(e) => d('kaggle', { ...s.kaggle, url: e.target.value })} /></Alan>
        </div>
      </fieldset>

      <fieldset className="ap-grup">
        <legend>İletişim düğmeleri</legend>
        <p className="ap-ipucu">İlk düğme koyu (ana) düğmedir. E-posta için bağlantıya <code>mailto:adresin@ornek.com</code> yaz. Bir platformun resmî simgesini kullanmak istersen, o platformun marka sayfasından indirdiğin SVG ya da PNG dosyasını &quot;Özel simge&quot; olarak yükle.</p>
        {s.baglantilar.map((b, i) => (
          <div key={i} className="ap-baglanti">
            <div className="ap-sira">
              <button type="button" onClick={() => baglantiTasi(i, -1)} disabled={i === 0} aria-label={`${b.ad}: yukarı taşı`}>↑</button>
              <button type="button" onClick={() => baglantiTasi(i, 1)} disabled={i === s.baglantilar.length - 1} aria-label={`${b.ad}: aşağı taşı`}>↓</button>
            </div>
            <span className="ap-onizleme" aria-hidden="true"><Ikon tip={b.ikon} ozel={b.ozelIkon} /></span>
            <div className="ap-baglanti-alanlar">
              <div className="ap-iki">
                <Alan etiket="Düğme yazısı"><input value={b.ad} onChange={(e) => baglantiDegis(i, { ad: e.target.value })} /></Alan>
                <Alan etiket="Bağlantı"><input value={b.url} onChange={(e) => baglantiDegis(i, { url: e.target.value })} /></Alan>
              </div>
              <div className="ap-iki">
                <Alan etiket="Genel simge">
                  <select value={b.ikon} onChange={(e) => baglantiDegis(i, { ikon: e.target.value as IkonTipi })}>
                    {IKON_TIPLERI.map((t) => <option key={t.deger} value={t.deger}>{t.ad}</option>)}
                  </select>
                </Alan>
                <DosyaAlani etiket="Özel simge (isteğe bağlı)" deger={b.ozelIkon} onChange={(v) => baglantiDegis(i, { ozelIkon: v })} kabul="image/svg+xml,image/png" />
              </div>
            </div>
            <button type="button" className="ap-dugme ap-dugme-tehlike" onClick={() => d('baglantilar', s.baglantilar.filter((_, j) => j !== i))}>Sil</button>
          </div>
        ))}
        <button type="button" className="ap-dugme" onClick={() => d('baglantilar', [...s.baglantilar, { ad: '', url: '', ikon: 'baglanti', ozelIkon: '' }])}>+ Düğme ekle</button>
      </fieldset>

      <fieldset className="ap-grup">
        <legend>Akademik profiller (Yayınlar sayfası)</legend>
        {s.akademikProfiller.map((p, i) => (
          <div key={i} className="ap-satir">
            <input aria-label="Ad" value={p.ad} onChange={(e) => d('akademikProfiller', s.akademikProfiller.map((x, j) => (j === i ? { ...x, ad: e.target.value } : x)))} placeholder="Google Scholar" />
            <input aria-label="Bağlantı" className="ap-genis" value={p.url} onChange={(e) => d('akademikProfiller', s.akademikProfiller.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} placeholder="https://…" />
            <input aria-label="Açıklama" value={p.aciklama} onChange={(e) => d('akademikProfiller', s.akademikProfiller.map((x, j) => (j === i ? { ...x, aciklama: e.target.value } : x)))} placeholder="Örn. ORCID numarası" />
            <button type="button" className="ap-dugme ap-dugme-tehlike" onClick={() => d('akademikProfiller', s.akademikProfiller.filter((_, j) => j !== i))}>Sil</button>
          </div>
        ))}
        <button type="button" className="ap-dugme" onClick={() => d('akademikProfiller', [...s.akademikProfiller, { ad: '', url: '', aciklama: '' }])}>+ Profil ekle</button>
      </fieldset>

      <div className="ap-form-dugmeler ap-yapiskan">
        <button type="submit" className="ap-dugme ap-dugme-ana">Profili kaydet</button>
      </div>
    </form>
  );
}
