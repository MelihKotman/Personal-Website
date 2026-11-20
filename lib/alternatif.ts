import type { Metadata } from 'next';

/**
 * Sayfa bazlı canonical + hreflang.
 * Not: Sayfada `alternates` verilince layout'taki tamamen ezilir; bu yüzden her sayfa kendi canonical'ını burada alır.
 */
export function alternatifler(tr: string, en: string, dil: 'tr' | 'en'): Metadata['alternates'] {
  return {
    canonical: dil === 'en' ? en : tr,
    languages: { tr, en, 'x-default': tr },
  };
}
