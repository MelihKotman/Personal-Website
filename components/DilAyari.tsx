'use client';

import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { dilYolu } from '@/lib/dil';

/** <html lang> değerini bulunulan sayfanın diline göre ayarlar. */
export default function DilAyari() {
  const yol = usePathname();
  useEffect(() => {
    document.documentElement.lang = dilYolu(yol ?? '/');
  }, [yol]);
  return null;
}
