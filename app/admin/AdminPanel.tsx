'use client';

import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { yazarlariAyir } from '@/lib/bibtex';
import { KIMLIK_TURLERI, kimlikleri, kimlikUyarisi } from '@/lib/kimlik';
import { AY_ADLARI_TAM, aralikYaz, olayUyarisi, sureYaz } from '@/lib/zaman';
import {
  IKON_TIPLERI, OLAY_TURLERI, YAYIN_TURLERI,
  type Baglanti, type Kimlik, type KimlikTuru, type Olay, type OlayTuru, type SiteCevirisi, type Icerik, type IkonTipi, type Proje, type Site, type Yayin,
} from '@/lib/tipler';
import Ikon from '@/components/Ikon';
import CvDuzenleyici from './CvDuzenleyici';

type Sekme = 'yayinlar' | 'projeler' | 'cv' | 'profil' | 'hakkimda' | 'iletisim' | 'akademik' | 'ingilizce';
/** Site bilgilerini düzenleyen sekmeler: hepsi aynı formu (ve kaydedilmemiş değişiklikleri) paylaşır */
const SITE_SEKMELERI: Sekme[] = ['profil', 'hakkimda', 'iletisim', 'akademik', 'ingilizce'];

/** Daha önce yayınlarda geçen yazarlar: yeni yayında öneri olarak çıkar */
const YazarOnerileri = createContext<string[]>([]);

const BOS_YAYIN: Yayin = {
  id: '', tur: 'Konferans bildirisi', baslik: '', yazarlar: 'M. Y. Kotman', yer: '', yayinevi: '',
  yil: String(new Date().getFullYear()), doi: '', pdf: '', ozet: '', anaSayfada: true,
};
const BOS_PROJE: Proje = {
  id: '', baslik: '', kategori: '', ozet: '', aciklama: '', teknolojiler: [], github: '', demo: '',
  anaSayfada: false,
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
  if (yanit.status === 401) { location.reload(); throw new Error('Oturum süresi doldu'); }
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
      .then((y) => {
        if (y.status === 401) location.reload();
        return y.ok ? y.json() : Promise.reject(new Error(`${y.status}`));
      })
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
      if (yanit.status === 401) { location.reload(); return; }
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
        <div className="ap-ust-dugmeler">
          <a className="ap-dugme" href="/" target="_blank" rel="noopener noreferrer">Siteyi aç</a>
          <ParolaDegistir bildir={bildir} />
          <button
            type="button"
            className="ap-dugme"
            onClick={async () => { await fetch('/api/admin/cikis', { method: 'POST' }); location.reload(); }}
          >
            Çıkış
          </button>
        </div>
      </header>

      <nav className="ap-sekmeler" aria-label="Bölümler">
        {([
          ['yayinlar', `Yayınlar (${icerik.yayinlar.length})`],
          ['projeler', `Projeler (${icerik.projeler.length})`],
          ['cv', 'CV'],
          ['profil', 'Profil'],
          ['hakkimda', 'Hakkımda sayfası'],
          ['iletisim', 'İletişim'],
          ['akademik', 'Akademik profiller'],
          ['ingilizce', 'İngilizce'],
        ] as [Sekme, string][]).map(([s, ad]) => (
          <button key={s} type="button" className={sekme === s ? 'secili' : ''} aria-pressed={sekme === s} onClick={() => setSekme(s)}>
            {ad}
          </button>
        ))}
      </nav>

      {sekme === 'yayinlar' && (
        <YazarOnerileri.Provider value={[...new Set(icerik.yayinlar.flatMap((y) => yazarlariAyir(y.yazarlar)).filter((a) => !/[[\]]/.test(a)))]}>
        <KayitBolumu<Yayin>
          key="yayinlar"
          kayitlar={icerik.yayinlar}
          bos={BOS_YAYIN}
          yeniEtiket="Yeni yayın ekle"
          altBilgi={(y) => [y.tur, y.yil, y.yer].filter(Boolean).join(' · ')}
          onDegis={(v) => kaydet('yayinlar', v)}
          Form={YayinFormu}
        />
        </YazarOnerileri.Provider>
      )}
      {sekme === 'projeler' && (
        <KayitBolumu<Proje>
          key="projeler"
          kayitlar={icerik.projeler}
          bos={BOS_PROJE}
          yeniEtiket="Yeni proje ekle"
          altBilgi={(p) => [p.durum === 'devam' ? '● Devam ediyor' : '', p.kategori, p.ozet].filter(Boolean).join(' · ')}
          onDegis={(v) => kaydet('projeler', v)}
          Form={ProjeFormu}
        />
      )}
      {sekme === 'cv' && <CvDuzenleyici key="cv" cv={icerik.cv} onKaydet={(c) => kaydet('cv', c)} />}
      {SITE_SEKMELERI.includes(sekme) && <ProfilFormu bolum={sekme} site={icerik.site} onKaydet={(s) => kaydet('site', s)} />}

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
  // Eski tek "doi" alanı tanımlayıcı listesine taşınır
  const [y, setY] = useState<Yayin>({ ...deger, kimlikler: kimlikleri(deger), doi: '' });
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
      <YazarSecici deger={y.yazarlar} onChange={(v) => d('yazarlar', v)} />
      <Alan etiket="Kısa açıklama" ipucu="Yayınlar sayfasında başlığın altında görünür. 2-4 cümle: ne sordun, nasıl yaptın, ne buldun. BibTeX'e abstract olarak da girer.">
        <MetinAlani rows={4} value={y.ozet ?? ''} onChange={(v) => d('ozet', v)} />
      </Alan>
      <Alan etiket="Kısa açıklama (İngilizce)" ipucu="Sitenin İngilizce sürümünde (/en) görünür. Boş bırakırsan Türkçesi gösterilir.">
        <MetinAlani rows={3} value={y.en?.ozet ?? ''} onChange={(v) => d('en', { ...y.en, ozet: v })} />
      </Alan>
      <Alan etiket={kitap ? 'Kitap adı' : y.tur === 'Dergi makalesi' ? 'Dergi adı' : 'Konferans adı'}>
        <input value={y.yer} onChange={(e) => d('yer', e.target.value)} />
      </Alan>
      {kitap && (
        <Alan etiket="Yayınevi">
          <input value={y.yayinevi} onChange={(e) => d('yayinevi', e.target.value)} />
        </Alan>
      )}
      <KimlikDuzenleyici
        liste={y.kimlikler ?? []}
        onChange={(v) => d('kimlikler', v)}
        oneri={kitap ? 'isbn' : 'doi'}
      />
      <DosyaAlani etiket="PDF" deger={y.pdf} onChange={(v) => d('pdf', v)} kabul="application/pdf" ipucu="İstersen tam metni yükle; yayıncının izin verdiğinden emin ol." />
      <label className="ap-anahtar">
        <input type="checkbox" checked={y.anaSayfada} onChange={(e) => d('anaSayfada', e.target.checked)} />
        <span>Ana sayfada göster</span>
      </label>
      <FormDugmeleri onIptal={onIptal} gecerli={!!y.baslik.trim()} />
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Yolculuk (zaman çizelgesi)                                          */

const BASLIK_ETIKETI: Record<OlayTuru, [string, string]> = {
  egitim: ['Derece / bölüm', 'Lisans, Bilgisayar Mühendisliği'],
  deneyim: ['Pozisyon', 'Araştırmacı Öğrenci, Stajyer Mühendis…'],
  topluluk: ['Görevin', 'Yönetim Kurulu Üyesi'],
  proje: ['Proje adı', 'homeVolt'],
  yayin: ['Yayın türü ya da başlığı', 'Konferans bildirisi'],
  yarisma: ['Yarışma ve derece', 'TEKNOFEST — Finalist'],
  odul: ['Ödül', 'Bölüm birinciliği'],
};
const KURUM_ETIKETI: Record<OlayTuru, string> = {
  egitim: 'Okul', deneyim: 'Kurum / şirket', topluluk: 'Topluluk adı', proje: 'Kurum ya da ekip (isteğe bağlı)',
  yayin: 'Konferans / dergi / kitap', yarisma: 'Düzenleyen', odul: 'Veren kurum',
};

function TarihSecici({ etiket, deger, onChange, kapali }: { etiket: string; deger?: string; onChange: (v: string) => void; kapali?: boolean }) {
  const m = /^(\d{0,4})(?:-(\d{1,2}))?$/.exec(deger ?? '') ?? [];
  const yil = m[1] ?? '';
  const ay = m[2] ? String(Number(m[2])) : '';
  const yaz = (y: string, a: string) => onChange(y ? (a ? `${y}-${a.padStart(2, '0')}` : y) : '');
  return (
    <div className="ap-alan">
      <span className="ap-etiket">{etiket}</span>
      <div className="ap-tarih">
        <select aria-label={`${etiket}: ay`} value={ay} disabled={kapali} onChange={(e) => yaz(yil, e.target.value)}>
          <option value="">Ay yok</option>
          {AY_ADLARI_TAM.map((ad, i) => <option key={ad} value={String(i + 1)}>{ad}</option>)}
        </select>
        <input
          aria-label={`${etiket}: yıl`}
          inputMode="numeric"
          placeholder="Yıl"
          value={yil}
          disabled={kapali}
          onChange={(e) => yaz(e.target.value.replace(/\D/g, '').slice(0, 4), ay)}
        />
      </div>
    </div>
  );
}

function OlayKarti({ o, onChange, onSil }: { o: Olay; onChange: (o: Olay) => void; onSil: () => void }) {
  const [etiketler, setEtiketler] = useState((o.etiketler ?? []).join(', '));
  // Yeni (başlıksız) olay açık gelir; dolu olanlar tek satırlık özet olarak kapalı durur
  const [acik, setAcik] = useState(!o.baslik.trim());
  const d = <K extends keyof Olay>(k: K, v: Olay[K]) => onChange({ ...o, [k]: v });
  const de = (k: 'baslik' | 'kurum' | 'konum' | 'aciklama', v: string) => onChange({ ...o, en: { ...o.en, [k]: v } });
  const uyari = olayUyarisi(o);
  const [baslikEtiketi, ornek] = BASLIK_ETIKETI[o.tur];
  const onizleme = [aralikYaz(o, 'tr'), sureYaz(o, 'tr')].filter(Boolean).join(' · ');
  const turAdi = OLAY_TURLERI.find((t) => t.deger === o.tur)?.tr ?? o.tur;
  return (
    <details className="ap-ol" open={acik} onToggle={(e) => setAcik((e.currentTarget as HTMLDetailsElement).open)}>
      <summary className="ap-ol-ozet">
        <span className="ap-rozet">{turAdi}</span>
        <span className="ap-ol-baslik">
          {o.baslik.trim() || 'Yeni olay'}
          {o.kurum?.trim() && <span className="ap-ol-kurum"> — {o.kurum}</span>}
        </span>
        {uyari && <span className="ap-ol-uyari" title={uyari}>⚠</span>}
        <span className="ap-ol-tarih">{onizleme || 'Tarih yok'}</span>
      </summary>
      <div className="ap-ol-govde">
        <div className="ap-ol-satir ap-ol-tur">
          <Alan etiket="Tür">
            <select value={o.tur} onChange={(e) => d('tur', e.target.value as OlayTuru)}>
              {OLAY_TURLERI.map((t) => <option key={t.deger} value={t.deger}>{t.tr}</option>)}
            </select>
          </Alan>
          <Alan etiket={baslikEtiketi}><input value={o.baslik} onChange={(e) => d('baslik', e.target.value)} placeholder={ornek} /></Alan>
        </div>
        <div className="ap-ol-satir">
          <Alan etiket={KURUM_ETIKETI[o.tur]}><input value={o.kurum ?? ''} onChange={(e) => d('kurum', e.target.value)} /></Alan>
          <Alan etiket="Konum (isteğe bağlı)"><input value={o.konum ?? ''} onChange={(e) => d('konum', e.target.value)} placeholder="Bolu, Ankara, Uzaktan…" /></Alan>
        </div>
        <div className="ap-ol-satir ap-ol-tarihler">
          <TarihSecici etiket="Başlangıç" deger={o.baslangic} onChange={(v) => d('baslangic', v)} />
          <TarihSecici etiket="Bitiş" deger={o.devam ? '' : o.bitis} kapali={o.devam} onChange={(v) => d('bitis', v)} />
          <label className="ap-anahtar ap-ol-devam">
            <input type="checkbox" checked={!!o.devam} onChange={(e) => onChange({ ...o, devam: e.target.checked, bitis: e.target.checked ? '' : o.bitis })} />
            <span>Devam ediyor</span>
          </label>
        </div>
        <Alan etiket="Açıklama"><MetinAlani rows={3} value={o.aciklama} onChange={(v) => d('aciklama', v)} /></Alan>
        <div className="ap-ol-satir">
          <Alan etiket="Etiketler (isteğe bağlı)" ipucu="Virgülle ayır: Python, PyTorch, YOLO">
            <input
              value={etiketler}
              onChange={(e) => setEtiketler(e.target.value)}
              onBlur={() => d('etiketler', etiketler.split(',').map((x) => x.trim()).filter(Boolean))}
            />
          </Alan>
          <Alan etiket="Bağlantı (isteğe bağlı)"><input type="url" value={o.baglanti ?? ''} onChange={(e) => d('baglanti', e.target.value)} placeholder="https://…" /></Alan>
        </div>
        <details className="ap-detay">
          <summary>İngilizce {o.en?.baslik ? '✓' : '— eksik'}</summary>
          <div className="ap-ol-satir">
            <Alan etiket="Title / position"><input value={o.en?.baslik ?? ''} onChange={(e) => de('baslik', e.target.value)} /></Alan>
            <Alan etiket="Organization"><input value={o.en?.kurum ?? ''} onChange={(e) => de('kurum', e.target.value)} /></Alan>
          </div>
          <Alan etiket="Location"><input value={o.en?.konum ?? ''} onChange={(e) => de('konum', e.target.value)} /></Alan>
          <Alan etiket="Description"><MetinAlani rows={3} value={o.en?.aciklama ?? ''} onChange={(v) => de('aciklama', v)} /></Alan>
        </details>
        {uyari && <span className="ap-uyari">⚠ {uyari}</span>}
        <div className="ap-ol-alt">
          <button type="button" className="ap-dugme ap-dugme-tehlike" onClick={onSil}>Bu olayı sil</button>
        </div>
      </div>
    </details>
  );
}

function OlayDuzenleyici({ olaylar, onChange }: { olaylar: Olay[]; onChange: (o: Olay[]) => void }) {
  // Kartların açık/kapalı durumu silme ve ekleme sırasında karışmasın diye her karta kalıcı bir anahtar verilir
  const sayac = useRef(olaylar.length);
  const [anahtarlar, setAnahtarlar] = useState<number[]>(() => olaylar.map((_, i) => i));
  const ks = anahtarlar.length === olaylar.length ? anahtarlar : olaylar.map((_, i) => i);
  return (
    <fieldset className="ap-grup">
      <legend>Yolculuk (Hakkımda sayfasındaki zaman çizelgesi)</legend>
      <p className="ap-ipucu">
        Sitede kendiliğinden sıralanır: devam edenler en üstte, sonra en yeniden en eskiye; burada eklediğin sıra önemli değil. Ayı bilmiyorsan &quot;Ay yok&quot; bırak,
        yalnızca yıl görünür. Bitiş tarihi olan kayıtlarda süre kendiliğinden hesaplanır. Kartı açmak için satıra tıkla.
      </p>
      <div className="ap-ol-liste">
        {olaylar.map((o, i) => (
          <OlayKarti
            key={ks[i]}
            o={o}
            onChange={(yeni) => onChange(olaylar.map((x, j) => (j === i ? yeni : x)))}
            onSil={() => {
              setAnahtarlar(ks.filter((_, j) => j !== i));
              onChange(olaylar.filter((_, j) => j !== i));
            }}
          />
        ))}
      </div>
      <button
        type="button"
        className="ap-dugme"
        onClick={() => {
          setAnahtarlar([...ks, sayac.current++]);
          onChange([...olaylar, { tur: 'deneyim', baslik: '', kurum: '', baslangic: String(new Date().getFullYear()), aciklama: '' }]);
        }}
      >
        + Olay ekle
      </button>
    </fieldset>
  );
}

/* ------------------------------------------------------------------ */
/* Parola değiştirme                                                   */

function ParolaDegistir({ bildir }: { bildir: (m: string, t?: 'iyi' | 'kotu') => void }) {
  const [acik, setAcik] = useState(false);
  const [mevcut, setMevcut] = useState('');
  const [yeni, setYeni] = useState('');
  const [tekrar, setTekrar] = useState('');
  const [hata, setHata] = useState('');

  async function gonder(e: React.FormEvent) {
    e.preventDefault();
    setHata('');
    if (yeni !== tekrar) { setHata('Yeni parolalar aynı değil.'); return; }
    const yanit = await fetch('/api/admin/parola', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mevcut, yeni }),
    });
    const veri = await yanit.json().catch(() => ({}));
    if (!yanit.ok) { setHata(veri.hata ?? 'Değiştirilemedi.'); return; }
    setAcik(false);
    setMevcut(''); setYeni(''); setTekrar('');
    bildir('Parola değiştirildi');
  }

  if (!acik) return <button type="button" className="ap-dugme" onClick={() => setAcik(true)}>Parolayı değiştir</button>;
  return (
    <form className="ap-parola" onSubmit={gonder}>
      <input type="password" aria-label="Mevcut parola" placeholder="Mevcut parola" autoComplete="current-password" value={mevcut} onChange={(e) => setMevcut(e.target.value)} required />
      <input type="password" aria-label="Yeni parola" placeholder="Yeni parola (en az 10)" autoComplete="new-password" value={yeni} onChange={(e) => setYeni(e.target.value)} required minLength={10} />
      <input type="password" aria-label="Yeni parola tekrar" placeholder="Yeni parola (tekrar)" autoComplete="new-password" value={tekrar} onChange={(e) => setTekrar(e.target.value)} required />
      <button type="submit" className="ap-dugme ap-dugme-ana">Kaydet</button>
      <button type="button" className="ap-dugme" onClick={() => { setAcik(false); setHata(''); }}>Vazgeç</button>
      {hata && <span className="ap-hata">{hata}</span>}
    </form>
  );
}

/* ------------------------------------------------------------------ */
/* Tanımlayıcılar (DOI, ISBN…)                                         */

function KimlikDuzenleyici({ liste, onChange, oneri }: { liste: Kimlik[]; onChange: (l: Kimlik[]) => void; oneri: KimlikTuru }) {
  const degis = (i: number, k: Partial<Kimlik>) => onChange(liste.map((x, j) => (j === i ? { ...x, ...k } : x)));
  const kullanilan = new Set(liste.map((k) => k.tur));
  const siradaki = ([oneri, 'doi', 'isbn', 'issn', 'arxiv', 'url', 'diger'] as KimlikTuru[]).find((t) => !kullanilan.has(t) || t === 'diger') ?? 'diger';
  return (
    <fieldset className="ap-grup">
      <legend>Tanımlayıcılar</legend>
      <p className="ap-ipucu">DOI, ISBN, ISSN, arXiv… Hangisi varsa onu ekle; birden fazla da olabilir. İlki sitede öne çıkar. Bağlantıları site kendisi kurar.</p>
      {liste.map((k, i) => {
        const tur = KIMLIK_TURLERI.find((t) => t.deger === k.tur);
        const uyari = kimlikUyarisi(k);
        return (
          <div key={i} className="ap-kimlik">
            <select aria-label="Tür" value={k.tur} onChange={(e) => degis(i, { tur: e.target.value as KimlikTuru })}>
              {KIMLIK_TURLERI.map((t) => <option key={t.deger} value={t.deger}>{t.ad}</option>)}
            </select>
            {k.tur === 'diger' && (
              <input aria-label="Etiket" className="ap-kimlik-etiket" value={k.etiket ?? ''} onChange={(e) => degis(i, { etiket: e.target.value })} placeholder="Ne? örn. Bildiri kitabı" />
            )}
            <input aria-label="Değer" className="ap-genis" value={k.deger} onChange={(e) => degis(i, { deger: e.target.value })} placeholder={tur?.ornek} />
            <button type="button" className="ap-dugme ap-dugme-tehlike" onClick={() => onChange(liste.filter((_, j) => j !== i))}>Sil</button>
            {uyari && <span className="ap-uyari">⚠ {uyari}</span>}
          </div>
        );
      })}
      <button type="button" className="ap-dugme" onClick={() => onChange([...liste, { tur: siradaki, deger: '' }])}>+ Tanımlayıcı ekle</button>
    </fieldset>
  );
}

/* PDF'ten kopyalanan metni temizler: satır sonlarını birleştirir, Unicode'u düzeltir. */
function metniTemizle(t: string) {
  return t
    .normalize('NFC')
    .replace(/\r\n?/g, '\n')
    .replace(/(\S)-\n(?=\S)/g, '$1-')
    .replace(/([^\n])\n(?!\n)/g, '$1 ')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\u00AD/g, '')
    .trim();
}

/** PDF kopyalamasından kalan tipik bozuklukları sayar ("ü retkenlik", "signi icant"). */
function bozuklukSayisi(t: string) {
  // Türkçede tek başına "ü", "ö", "ğ" gibi bir kelime olmaz: "toplumsal ü retkenlik" PDF bozulmasıdır.
  const ayrik = (t.match(/(^|\s)[üöğçşıÜÖĞÇŞ] (?=[a-zçğıöşü]{2,})/g) ?? []).length;
  // "fi" / "fl" bitişik harfleri kaybolunca kalan parçalar
  const kayip = (t.match(/\b(signi icant|speci ic\w*|re lect\w*|identi \w+|classi \w+|de ned|ef cient|in uence|ilter\w*|iltre\w*)\b/gi) ?? []).length;
  return ayrik + kayip;
}

function MetinAlani({ value, onChange, rows }: { value: string; onChange: (v: string) => void; rows: number }) {
  const sorun = bozuklukSayisi(value);
  return (
    <>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onPaste={(e) => {
          const yapisan = e.clipboardData.getData('text/plain');
          if (!yapisan.includes('\n')) return;
          e.preventDefault();
          const el = e.currentTarget;
          const yeni = value.slice(0, el.selectionStart) + metniTemizle(yapisan) + value.slice(el.selectionEnd);
          onChange(yeni);
        }}
      />
      {sorun >= 2 && (
        <span className="ap-uyari">
          ⚠ Metin PDF&apos;ten kopyalanırken bozulmuş olabilir (ör. &quot;ü retkenlik&quot;, &quot;signi icant&quot;: harfler ayrılmış ya da &quot;fi&quot; kaybolmuş). Yayınlamadan önce kontrol et.
        </span>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Yazar seçici                                                        */

const benMiyim = (a: string) => /kotman/i.test(a);

function YazarSecici({ deger, onChange }: { deger: string; onChange: (v: string) => void }) {
  const oneriler = useContext(YazarOnerileri);
  const [yeni, setYeni] = useState('');
  const yazarlar = yazarlariAyir(deger);
  const yaz = (liste: string[]) => onChange(liste.join(', '));

  function ekle(ad: string) {
    const temiz = ad.trim().replace(/,$/, '');
    if (!temiz) return;
    if (!yazarlar.some((a) => a.toLocaleLowerCase('tr') === temiz.toLocaleLowerCase('tr'))) yaz([...yazarlar, temiz]);
    setYeni('');
  }
  function tasi(i: number, yon: -1 | 1) {
    const l = [...yazarlar];
    [l[i], l[i + yon]] = [l[i + yon], l[i]];
    yaz(l);
  }
  const yeniKisiler = yazarlar.filter((a) => !benMiyim(a) && !/[[\]]/.test(a) && !oneriler.includes(a));
  const kullanilmamis = oneriler.filter((o) => !benMiyim(o) && !yazarlar.includes(o));

  return (
    <fieldset className="ap-grup">
      <legend>Yazarlar</legend>
      <ol className="ap-yazarlar">
        {yazarlar.map((a, i) => (
          <li key={`${a}-${i}`} className={benMiyim(a) ? 'ben' : ''}>
            <span className="ap-yazar-sira">{i + 1}</span>
            <span className="ap-yazar-ad">{a}{benMiyim(a) && <em> (sen)</em>}</span>
            <button type="button" onClick={() => tasi(i, -1)} disabled={i === 0} aria-label={`${a} öne al`}>↑</button>
            <button type="button" onClick={() => tasi(i, 1)} disabled={i === yazarlar.length - 1} aria-label={`${a} geri al`}>↓</button>
            <button type="button" onClick={() => yaz(yazarlar.filter((_, j) => j !== i))} aria-label={`${a} kaldır`}>×</button>
          </li>
        ))}
      </ol>
      <div className="ap-yazar-ekle">
        <input
          value={yeni}
          list="yazar-onerileri"
          placeholder="Ortak yazar ekle, örn. A. Yılmaz"
          onChange={(e) => (e.target.value.endsWith(',') ? ekle(e.target.value) : setYeni(e.target.value))}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); ekle(yeni); } }}
          aria-label="Yazar adı"
        />
        <datalist id="yazar-onerileri">{kullanilmamis.map((o) => <option key={o} value={o} />)}</datalist>
        <button type="button" className="ap-dugme" onClick={() => ekle(yeni)} disabled={!yeni.trim()}>Ekle</button>
      </div>
      {kullanilmamis.length > 0 && (
        <div className="ap-yazar-oneriler">
          <span className="ap-ipucu">Önceki yayınlardan:</span>
          {kullanilmamis.slice(0, 12).map((o) => (
            <button key={o} type="button" onClick={() => ekle(o)}>+ {o}</button>
          ))}
        </div>
      )}
      <span className="ap-ipucu">
        Sıra atıftaki yazar sırasıdır. Aynı kişiyi her yayında aynı biçimde yaz ki ağda tek düğüm olsun.
        {yeniKisiler.length > 0 && <> Bu yayın ağa {yeniKisiler.length} yeni kişi ekleyecek: <b>{yeniKisiler.join(', ')}</b>.</>}
      </span>
    </fieldset>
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
      <div className="ap-iki">
        <Alan etiket="Durum" ipucu="Devam edenler Projeler sayfasında ayrı bölümde ve ana sayfada &quot;Şu an üzerinde çalıştıklarım&quot; altında görünür.">
          <select value={p.durum ?? 'tamam'} onChange={(e) => d('durum', e.target.value as Proje['durum'])}>
            <option value="tamam">Tamamlandı</option>
            <option value="devam">Devam ediyor</option>
          </select>
        </Alan>
        <Alan etiket="Şu anki aşama" ipucu="Yalnızca devam edenlerde görünür. Örn. Faz 2: RAG notebook'ları">
          <input value={p.asama ?? ''} onChange={(e) => d('asama', e.target.value)} disabled={p.durum !== 'devam'} />
        </Alan>
      </div>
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
      <fieldset className="ap-grup">
        <legend>İngilizce (isteğe bağlı)</legend>
        <p className="ap-ipucu">Sitenin İngilizce sürümünde (/en) bunlar görünür. Boş bıraktığın alanın Türkçesi gösterilir.</p>
        <div className="ap-iki">
          <Alan etiket="Title"><input value={p.en?.baslik ?? ''} onChange={(e) => d('en', { ...p.en, baslik: e.target.value })} /></Alan>
          <Alan etiket="Category"><input value={p.en?.kategori ?? ''} onChange={(e) => d('en', { ...p.en, kategori: e.target.value })} /></Alan>
        </div>
        <Alan etiket="Short summary"><input value={p.en?.ozet ?? ''} onChange={(e) => d('en', { ...p.en, ozet: e.target.value })} /></Alan>
        {p.durum === 'devam' && (
          <Alan etiket="Current stage"><input value={p.en?.asama ?? ''} onChange={(e) => d('en', { ...p.en, asama: e.target.value })} /></Alan>
        )}
        <Alan etiket="Description"><textarea rows={3} value={p.en?.aciklama ?? ''} onChange={(e) => d('en', { ...p.en, aciklama: e.target.value })} /></Alan>
      </fieldset>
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

function ProfilFormu({ bolum, site, onKaydet }: { bolum: Sekme; site: Site; onKaydet: (s: Site) => void }) {
  const [s, setS] = useState<Site>(site);
  const [hakkimda, setHakkimda] = useState(site.hakkimda.join('\n\n'));
  const [ilgi, setIlgi] = useState(site.ilgiAlanlari.join(', '));
  const [uygulama, setUygulama] = useState(site.uygulamaAlanlari.join(', '));
  const [hakkimdaEn, setHakkimdaEn] = useState((site.en?.hakkimda ?? []).join('\n\n'));
  const [ilgiEn, setIlgiEn] = useState((site.en?.ilgiAlanlari ?? []).join(', '));
  const [uygulamaEn, setUygulamaEn] = useState((site.en?.uygulamaAlanlari ?? []).join(', '));
  const de = <K extends keyof SiteCevirisi>(k: K, v: SiteCevirisi[K]) => setS((o) => ({ ...o, en: { ...o.en, [k]: v } }));
  const olaylar = s.zamanCizelgesi ?? [];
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
          en: {
            ...s.en,
            hakkimda: hakkimdaEn.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean),
            ilgiAlanlari: virgul(ilgiEn),
            uygulamaAlanlari: virgul(uygulamaEn),
          },
        });
      }}
    >
      {bolum === 'profil' && (
        <>
        <p className="ap-ipucu">Sitenin her yerinde görünen temel bilgiler: ad, unvan, durum rozeti, portre ve özgeçmiş.</p>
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
        <Alan etiket="Durum rozeti (üst menüde)" ipucu="Örn. Staj ve iş fırsatlarına açık. Boş bırakırsan rozet görünmez.">
          <input value={s.durum ?? ''} onChange={(e) => d('durum', e.target.value)} />
        </Alan>
        <DosyaAlani etiket="Portre fotoğrafı" deger={s.portre} onChange={(v) => d('portre', v)} kabul="image/*" />
        <DosyaAlani etiket="Özgeçmiş (PDF)" deger={s.ozgecmis} onChange={(v) => d('ozgecmis', v)} kabul="application/pdf" />
      </fieldset>
        </>
      )}
      {bolum === 'hakkimda' && (
        <>
        <p className="ap-ipucu">Ana sayfadaki &quot;Kısaca&quot; ile Hakkımda sayfasındaki metinler, yolculuk (zaman çizelgesi) ve araçlar.</p>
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
      <OlayDuzenleyici olaylar={olaylar} onChange={(v) => d('zamanCizelgesi', v)} />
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
        </>
      )}
      {bolum === 'iletisim' && (
        <>
        <p className="ap-ipucu">Ana sayfa ve sayfa altlarındaki iletişim düğmeleri. İlk düğme koyu (ana) düğmedir; e-posta için <code>mailto:adresin@ornek.com</code> yaz.</p>
        <fieldset className="ap-grup">
          <legend>İletişim düğmeleri</legend>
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
                <details className="ap-detay">
                  <summary>Ayrıntılar: İngilizce yazı ve simge</summary>
                  <Alan etiket="Düğme yazısı (İngilizce)"><input value={b.adEn ?? ''} onChange={(e) => baglantiDegis(i, { adEn: e.target.value })} placeholder={b.ad} /></Alan>
                  <div className="ap-iki">
                    <Alan etiket="Genel simge">
                      <select value={b.ikon} onChange={(e) => baglantiDegis(i, { ikon: e.target.value as IkonTipi })}>
                        {IKON_TIPLERI.map((t) => <option key={t.deger} value={t.deger}>{t.ad}</option>)}
                      </select>
                    </Alan>
                    <DosyaAlani etiket="Resmî logo (SVG/PNG, isteğe bağlı)" deger={b.ozelIkon} onChange={(v) => baglantiDegis(i, { ozelIkon: v })} kabul="image/svg+xml,image/png" />
                  </div>
                </details>
              </div>
              <button type="button" className="ap-dugme ap-dugme-tehlike" onClick={() => d('baglantilar', s.baglantilar.filter((_, j) => j !== i))}>Sil</button>
            </div>
          ))}
          <button type="button" className="ap-dugme" onClick={() => d('baglantilar', [...s.baglantilar, { ad: '', url: '', ikon: 'baglanti', ozelIkon: '' }])}>+ Düğme ekle</button>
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
        </>
      )}
      {bolum === 'akademik' && (
        <>
        <p className="ap-ipucu">Yayınlar sayfasının altındaki kartlar: ORCID, Google Scholar, DergiPark, Scopus, ResearchGate… Platformun resmî logosunu &quot;Ayrıntılar&quot; içinden yükleyebilirsin.</p>
        <fieldset className="ap-grup">
          <legend>Akademik profiller</legend>
          {s.akademikProfiller.map((p, i) => (
            <div key={i} className="ap-profil-satir">
              <div className="ap-satir">
                <input aria-label="Ad" value={p.ad} onChange={(e) => d('akademikProfiller', s.akademikProfiller.map((x, j) => (j === i ? { ...x, ad: e.target.value } : x)))} placeholder="Google Scholar" />
                <input aria-label="Bağlantı" className="ap-genis" value={p.url} onChange={(e) => d('akademikProfiller', s.akademikProfiller.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)))} placeholder="https://…" />
                <input aria-label="Açıklama" value={p.aciklama} onChange={(e) => d('akademikProfiller', s.akademikProfiller.map((x, j) => (j === i ? { ...x, aciklama: e.target.value } : x)))} placeholder="Örn. ORCID numarası" />
                <button type="button" className="ap-dugme ap-dugme-tehlike" onClick={() => d('akademikProfiller', s.akademikProfiller.filter((_, j) => j !== i))}>Sil</button>
              </div>
              <details className="ap-detay">
                <summary>Ayrıntılar: platform logosu</summary>
                <DosyaAlani etiket="Platform logosu (SVG/PNG, isteğe bağlı)" deger={p.ozelIkon ?? ''} onChange={(v) => d('akademikProfiller', s.akademikProfiller.map((x, j) => (j === i ? { ...x, ozelIkon: v } : x)))} kabul="image/svg+xml,image/png" />
              </details>
            </div>
          ))}
          <button type="button" className="ap-dugme" onClick={() => d('akademikProfiller', [...s.akademikProfiller, { ad: '', url: '', aciklama: '', ozelIkon: '' }])}>+ Profil ekle</button>
        </fieldset>
        </>
      )}
      {bolum === 'ingilizce' && (
        <>
      <fieldset className="ap-grup">
        <legend>İngilizce sürüm (/en)</legend>
        <p className="ap-ipucu">Sitenin İngilizce sayfalarında bunlar görünür. Boş bıraktığın alanın Türkçesi gösterilir.</p>
        <div className="ap-iki">
          <Alan etiket="Title (unvan)"><input value={s.en?.unvan ?? ''} onChange={(e) => de('unvan', e.target.value)} /></Alan>
          <Alan etiket="Institution (kurum)"><input value={s.en?.kurum ?? ''} onChange={(e) => de('kurum', e.target.value)} /></Alan>
        </div>
        <Alan etiket="Status badge (durum rozeti)"><input value={s.en?.durum ?? ''} onChange={(e) => de('durum', e.target.value)} placeholder="Open to internships and jobs" /></Alan>
        <Alan etiket="In short (kısaca)"><textarea rows={3} value={s.en?.kisaca ?? ''} onChange={(e) => de('kisaca', e.target.value)} /></Alan>
        <Alan etiket="About (hakkımda)" ipucu="Paragrafları boş bir satırla ayır.">
          <textarea rows={6} value={hakkimdaEn} onChange={(e) => setHakkimdaEn(e.target.value)} />
        </Alan>
        <div className="ap-iki">
          <Alan etiket="Degree (bölüm)"><input value={s.en?.egitim?.bolum ?? ''} onChange={(e) => de('egitim', { ...s.en?.egitim, bolum: e.target.value })} /></Alan>
          <Alan etiket="Year (dönem)"><input value={s.en?.egitim?.donem ?? ''} onChange={(e) => de('egitim', { ...s.en?.egitim, donem: e.target.value })} /></Alan>
        </div>
        <Alan etiket="School (okul)"><input value={s.en?.egitim?.okul ?? ''} onChange={(e) => de('egitim', { ...s.en?.egitim, okul: e.target.value })} /></Alan>
        <Alan etiket="Interests (ilgi alanları)" ipucu="Virgülle ayır."><input value={ilgiEn} onChange={(e) => setIlgiEn(e.target.value)} /></Alan>
        <Alan etiket="Application areas (uygulama alanları)" ipucu="Virgülle ayır."><input value={uygulamaEn} onChange={(e) => setUygulamaEn(e.target.value)} /></Alan>
        <span className="ap-etiket">Tools (araçlar) — Türkçedeki gruplarla aynı sırada</span>
        {s.araclar.map((a, i) => {
          const enA = s.en?.araclar ?? [];
          const yaz = (alan: 'baslik' | 'icerik', v: string) => {
            const yeni = s.araclar.map((_, j) => ({ baslik: enA[j]?.baslik ?? '', icerik: enA[j]?.icerik ?? '' }));
            yeni[i] = { ...yeni[i], [alan]: v };
            de('araclar', yeni);
          };
          return (
            <div key={i} className="ap-satir">
              <input aria-label="Group name" value={enA[i]?.baslik ?? ''} onChange={(e) => yaz('baslik', e.target.value)} placeholder={a.baslik || 'Group'} />
              <input aria-label="Tools" className="ap-genis" value={enA[i]?.icerik ?? ''} onChange={(e) => yaz('icerik', e.target.value)} placeholder={a.icerik} />
            </div>
          );
        })}
      </fieldset>
        </>
      )}
      <div className="ap-form-dugmeler ap-yapiskan">
        <button type="submit" className="ap-dugme ap-dugme-ana">Kaydet</button>
      </div>
    </form>
  );
}
