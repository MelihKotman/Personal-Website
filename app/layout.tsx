import type { Metadata } from 'next';
import { siteOku } from '@/lib/icerik';
import './globals.css';

export function generateMetadata(): Metadata {
  const site = siteOku();
  return {
    title: { default: site.ad, template: `%s — ${site.ad}` },
    description: site.kisaca,
  };
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Space+Grotesk:wght@500;700&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
