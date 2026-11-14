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

1. Bu klasörü GitHub'da yeni bir repoya gönder.
2. <https://vercel.com> adresinde GitHub hesabınla giriş yap, "Add New → Project" ile repoyu seç, hiçbir ayarı değiştirmeden "Deploy" de.
3. Bundan sonra panelde değişiklik yapıp `git add . && git commit -m "içerik güncellendi" && git push` yaptığında site kendiliğinden güncellenir.

## Klasörler

| Yol | Ne var |
| --- | --- |
| `content/` | Site içeriği (panel buraya yazar) |
| `app/` | Sayfalar: ana sayfa, projeler, yayınlar, hakkımda, admin |
| `components/Hero.tsx` | Ana sayfadaki 10 sahneli animasyon |
| `lib/sahneler.ts` | Animasyonun sahne verileri ve renkleri |
| `app/globals.css` | Tüm site stilleri |
| `public/uploads/` | Panelden yüklenen dosyalar |
