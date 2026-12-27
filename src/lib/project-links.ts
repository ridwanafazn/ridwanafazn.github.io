// src/lib/project-links.ts — kelompokkan tautan project untuk ringkasan di /projects/[id].
// Murni (tanpa import astro:*). Dibaca dari label, bukan URL: `/tree/main/client` itu kode,
// `/tree/main/docs` itu dokumentasi, dan APK di GitHub Releases itu aplikasi.

export type LinkGroup<T> = { name: string; links: T[] };

// Urutan aturan penting: "API Docs" dan "Backend Docs" harus kena Dokumentasi lebih dulu.
const RULES: [name: string, pattern: RegExp][] = [
  ['Dokumentasi', /\b(docs?|dokumentasi|swagger|laporan|report|research|riset|article|artikel|architecture|arsitektur)\b/i],
  ['Kode', /\b(repo|repository|source|kode)\b/i],
  ['Aplikasi & API', /\b(app|aplikasi|web|website|demo|live|apk|api|server|service|gateway)\b/i],
];
const FALLBACK = 'Lainnya';
const DISPLAY_ORDER = ['Aplikasi & API', 'Kode', 'Dokumentasi', FALLBACK];

/** Kelompok kosong tidak ikut; urutan tautan di dalam kelompok mengikuti urutan admin. */
export function groupLinks<T extends { label: string }>(links: T[]): LinkGroup<T>[] {
  const nameOf = (label: string) => RULES.find(([, pattern]) => pattern.test(label))?.[0] ?? FALLBACK;
  return DISPLAY_ORDER.map((name) => ({
    name,
    links: links.filter((link) => nameOf(link.label) === name),
  })).filter((group) => group.links.length > 0);
}
