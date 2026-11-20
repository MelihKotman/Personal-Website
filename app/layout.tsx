import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { Inter, JetBrains_Mono, Pixelify_Sans, Space_Grotesk } from 'next/font/google';
import DilAyari from '@/components/DilAyari';
import Gozlemci from '@/components/Gozlemci';
import Yukleyici from '@/components/Yukleyici';
import { siteOku } from '@/lib/icerik';
import { SITE_ADRESI } from '@/lib/siteAdresi';
import './globals.css';

// Yazı tipleri derleme sırasında indirilir ve siteden sunulur: ziyaretçiler Google'a istek atmaz.
const inter = Inter({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600'], variable: '--f-govde', display: 'swap' });
const space = Space_Grotesk({ subsets: ['latin', 'latin-ext'], weight: ['500', '700'], variable: '--f-baslik', display: 'swap' });
const pixel = Pixelify_Sans({ subsets: ['latin', 'latin-ext'], weight: ['400', '500', '600', '700'], variable: '--f-ozel', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin', 'latin-ext'], weight: ['400', '600'], variable: '--f-mono', display: 'swap' });

export function generateMetadata(): Metadata {
  const site = siteOku();
  return {
    metadataBase: new URL(SITE_ADRESI),
    title: { default: site.ad, template: `%s — ${site.ad}` },
    description: site.kisaca,
    alternates: { canonical: '/', languages: { tr: '/', en: '/en', 'x-default': '/' } },
    openGraph: { type: 'website', siteName: site.ad, title: site.ad, description: site.kisaca, locale: 'tr_TR', alternateLocale: ['en_US'] },
    twitter: { card: 'summary_large_image', title: site.ad, description: site.kisaca },
    verification: { google: 'YGHIdE0o2icEw3UUNwA8r17Kq1ggq5-0schAuo9uNBk' },
  };
}

export const viewport: Viewport = { themeColor: '#0B0B0C' };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning className={`${inter.variable} ${space.variable} ${pixel.variable} ${mono.variable}`}>
      <head>
        <script
          // Açılış ekranı yalnızca oturumun ilk ziyaretinde görünür; içerik ilk karede gizli kalsın diye burada.
          dangerouslySetInnerHTML={{
            __html: "try{if(!sessionStorage.getItem('mk-acilis')&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.classList.add('yukleniyor')}catch(e){}",
          }}
        />
      </head>
      <body>
        <Yukleyici />
        {children}
        <Gozlemci />
        <DilAyari />
        {/* Çerezsiz ziyaret sayımı; yalnızca Vercel'de Web Analytics açıkken veri toplar */}
        <Analytics />
      </body>
    </html>
  );
}
