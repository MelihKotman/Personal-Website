// GitHub'dan canlı bilgi: yıldız, dil, son güncelleme. Sonuçlar bir saat önbellekte tutulur.
// GITHUB_TOKEN ortam değişkeni varsa istek sınırı yükselir (zorunlu değil).

export interface RepoBilgisi {
  yildiz: number;
  catal: number;
  dil: string | null;
  guncelleme: string;
}
export interface ProfilBilgisi {
  repo: number;
  takipci: number;
}

const basliklar = (): HeadersInit => ({
  Accept: 'application/vnd.github+json',
  'User-Agent': 'melih-kotman-site',
  ...(process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}),
});

async function getir<T>(yol: string): Promise<T | null> {
  try {
    const yanit = await fetch(`https://api.github.com${yol}`, {
      headers: basliklar(),
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4000),
    });
    return yanit.ok ? ((await yanit.json()) as T) : null;
  } catch {
    return null;
  }
}

export function repoAdi(url: string): [string, string] | null {
  const m = /github\.com\/([^/\s?#]+)\/([^/\s?#]+)/i.exec(url);
  return m ? [m[1], m[2].replace(/\.git$/, '')] : null;
}

export function kullaniciAdi(url: string, kullanici = ''): string {
  if (kullanici.trim()) return kullanici.trim().replace(/^@/, '');
  return /github\.com\/([^/\s?#]+)\/?$/i.exec(url)?.[1] ?? '';
}

export async function repoBilgisi(url: string): Promise<RepoBilgisi | null> {
  const ad = repoAdi(url);
  if (!ad) return null;
  const j = await getir<{ stargazers_count: number; forks_count: number; language: string | null; pushed_at: string }>(`/repos/${ad[0]}/${ad[1]}`);
  return j ? { yildiz: j.stargazers_count, catal: j.forks_count, dil: j.language, guncelleme: j.pushed_at } : null;
}

export async function profilBilgisi(url: string, kullanici = ''): Promise<ProfilBilgisi | null> {
  const ad = kullaniciAdi(url, kullanici);
  if (!ad) return null;
  const j = await getir<{ public_repos: number; followers: number }>(`/users/${ad}`);
  return j ? { repo: j.public_repos, takipci: j.followers } : null;
}

export function onceMetni(iso: string, dil: 'tr' | 'en') {
  const fark = (new Date(iso).getTime() - Date.now()) / 1000;
  const rtf = new Intl.RelativeTimeFormat(dil, { numeric: 'auto' });
  const birimler: [Intl.RelativeTimeFormatUnit, number][] = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]];
  for (const [birim, sn] of birimler) {
    if (Math.abs(fark) >= sn || birim === 'minute') return rtf.format(Math.round(fark / sn), birim);
  }
  return '';
}
