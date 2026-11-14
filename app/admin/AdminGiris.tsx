'use client';

import { useState } from 'react';

/** Parola belirleme (ilk kez) ya da giriş ekranı. */
export default function AdminGiris({ kurulum, enKisa }: { kurulum: boolean; enKisa: number }) {
  const [parola, setParola] = useState('');
  const [tekrar, setTekrar] = useState('');
  const [goster, setGoster] = useState(false);
  const [hata, setHata] = useState('');
  const [bekle, setBekle] = useState(false);

  async function gonder(e: React.FormEvent) {
    e.preventDefault();
    setHata('');
    if (kurulum && parola !== tekrar) { setHata('İki parola aynı değil.'); return; }
    setBekle(true);
    try {
      const yanit = await fetch(kurulum ? '/api/admin/parola' : '/api/admin/giris', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(kurulum ? { yeni: parola } : { parola }),
      });
      const veri = await yanit.json().catch(() => ({}));
      if (!yanit.ok) { setHata(veri.hata ?? 'Bir sorun oldu.'); return; }
      location.reload();
    } catch {
      setHata('Sunucuya ulaşılamadı.');
    } finally {
      setBekle(false);
      setParola('');
      setTekrar('');
    }
  }

  return (
    <div className="ap ap-giris">
      <form className="ap-giris-kutu" onSubmit={gonder}>
        <span className="ap-giris-logo" aria-hidden="true">■ M—K</span>
        <h1>{kurulum ? 'Panel parolanı belirle' : 'Yönetim paneli'}</h1>
        <p className="ap-bilgi">
          {kurulum
            ? `İlk kez açıyorsun. En az ${enKisa} karakterlik, başka yerde kullanmadığın bir parola seç. Parola yalnızca bu bilgisayarda, şifrelenmiş (özetlenmiş) olarak saklanır; GitHub'a gitmez.`
            : 'Devam etmek için parolanı gir.'}
        </p>
        <label className="ap-alan">
          <span className="ap-etiket">Parola</span>
          <input
            type={goster ? 'text' : 'password'}
            value={parola}
            onChange={(e) => setParola(e.target.value)}
            autoComplete={kurulum ? 'new-password' : 'current-password'}
            autoFocus
            required
            minLength={kurulum ? enKisa : undefined}
          />
        </label>
        {kurulum && (
          <label className="ap-alan">
            <span className="ap-etiket">Parola (tekrar)</span>
            <input type={goster ? 'text' : 'password'} value={tekrar} onChange={(e) => setTekrar(e.target.value)} autoComplete="new-password" required />
          </label>
        )}
        <label className="ap-anahtar">
          <input type="checkbox" checked={goster} onChange={(e) => setGoster(e.target.checked)} />
          <span>Parolayı göster</span>
        </label>
        {hata && <p className="ap-hata" role="alert">{hata}</p>}
        <button type="submit" className="ap-dugme ap-dugme-ana" disabled={bekle}>
          {bekle ? 'Bekle…' : kurulum ? 'Parolayı kaydet ve gir' : 'Giriş yap'}
        </button>
        {!kurulum && (
          <p className="ap-ipucu">Parolayı unuttuysan proje klasöründeki <code>.admin/parola.json</code> dosyasını sil; panel yeni parola belirlemeni ister.</p>
        )}
      </form>
    </div>
  );
}
