# Melih Yiğit Kotman — kişisel site

Next.js ile yazılmış kişisel site. Projeler, yayınlar ve profil bilgileri `content/` klasöründeki JSON dosyalarında durur; bunları elle değil, yönetim panelinden düzenlersin.

## Çalıştırmak

```bash
npm install      # yalnızca ilk sefer
npm run dev
```

- Site: <http://localhost:3000>
- Yönetim paneli: <http://localhost:3000/admin>

## Yönetim paneli

- **Yayınlar / Projeler:** ekle, düzenle, sil; ↑ ↓ ile sırala; "Ana sayfada" kutusuyla ana sayfada görünüp görünmeyeceğini seç.
- **Profil ve bağlantılar:** kısaca ve hakkımda metinleri, portre, özgeçmiş PDF'i, GitHub ve Kaggle bağlantıları, iletişim düğmeleri, akademik profiller.
- Yüklediğin görseller ve PDF'ler `public/uploads/` klasörüne kaydedilir.
- Her değişiklik anında `content/` klasörüne yazılır.

Panel **yalnızca kendi bilgisayarında** (`npm run dev`) açılır. Yayındaki sitede `/admin` adresi yoktur, bu yüzden şifreye gerek yok ve kimse içeriğini değiştiremez.

## Yayına almak (Vercel, ücretsiz)

1. Değişiklikleri kaydet: `git add . && git commit -m "site hazır"`.
2. GitHub'da yeni bir repo aç (gizli olabilir) ve bu klasörü oraya gönder (`git remote add origin …` ve `git push -u origin main`).
3. <https://vercel.com> adresinde GitHub hesabınla giriş yap, "Add New → Project" ile repoyu seç, ayarlara dokunmadan "Deploy" de.
4. İsteğe bağlı ortam değişkenleri (Vercel → Project → Settings → Environment Variables):
   - `SITE_URL`: kendi alan adını bağladıysan, örn. `https://melihkotman.com`. Boşsa Vercel adresi kullanılır.
   - `GITHUB_TOKEN`: canlı GitHub bilgisinin istek sınırını yükseltir. GitHub'da hiçbir izni olmayan bir "fine-grained token" yeterli. Asla `NEXT_PUBLIC_` ile başlayan bir ada koyma.
5. Bundan sonra panelde değişiklik yapıp `git add . && git commit -m "içerik güncellendi" && git push` yaptığında site kendiliğinden güncellenir.

## Güvenlik

- **Panel parolalıdır.** İlk açılışta parola belirlersin (en az 10 karakter). Parolanın kendisi saklanmaz; yalnızca scrypt özeti `.admin/parola.json` dosyasına yazılır ve bu klasör git'e girmez. Oturum 8 saat sürer, 5 yanlış denemeden sonra giriş kilitlenir. Parolayı unutursan `.admin/parola.json` dosyasını sil.
- **Panel yayında yoktur.** `/admin` ve `/api/admin/*` yayındaki sitede 404 döner; içerik yalnızca kendi bilgisayarından değişir, değişiklikler git ile gider.
- **Geliştirme sunucusu yalnızca bu bilgisayarı dinler** (`npm run dev` → `127.0.0.1`). Aynı Wi‑Fi'deki biri panele ulaşamaz. `-H 0.0.0.0` ile çalıştırma.
- **Panel uçları başka sitelerden gelen istekleri reddeder** (`lib/yerelKoruma.ts`): sahte Host, yabancı Origin ve çapraz site istekleri 404 alır.
- **Güvenlik başlıkları** `next.config.ts` içinde: içerik güvenlik politikası (CSP), çerçeve içine gömülme yasağı, HSTS, MIME koklama yasağı, izin politikası. Yüklenen dosyalar (`/uploads`) hiçbir koşulda betik çalıştıramaz.
- **Yazı tipleri siteden sunulur**; ziyaretçilerin tarayıcısı Google'a istek atmaz.
- **Sırlar**: `.env` dosyaları git'e girmez. Token'ları yalnızca Vercel ayarlarına yaz.
- Bağımlılıkları ara ara kontrol et: `npm audit` ve `npm update`.

## Klasörler

| Yol | Ne var |
| --- | --- |
| `content/` | Site içeriği (panel buraya yazar) |
| `app/` | Sayfalar: ana sayfa, projeler, yayınlar, hakkımda, admin |
| `components/Hero.tsx` | Ana sayfadaki 10 sahneli animasyon |
| `lib/sahneler.ts` | Animasyonun sahne verileri ve renkleri |
| `app/globals.css` | Tüm site stilleri |
| `public/uploads/` | Panelden yüklenen dosyalar |
| `components/sayfalar/` | Sayfaların iki dilli asıl içeriği (TR kökte, EN `/en` altında) |
| `lib/dil.tsx` | Arayüz metinleri ve İngilizce çeviriler |
