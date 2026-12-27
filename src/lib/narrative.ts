// src/lib/narrative.ts — narasi project (`longDescription`).
// Satu sumber untuk halaman publik, preview admin, dan editor narasi.
// Murni (tanpa import astro:*), aman dipakai di klien.

export type NarrativeSection = { heading: string | null; paragraphs: string[] };

/** Batas `longDescription` di skema validasi (src/lib/validation/portfolio.ts). */
export const NARRATIVE_MAX = 5000;

/** Judul bagian yang dipakai project yang ada, jadi tombol pintas di editor. */
export const NARRATIVE_PRESETS = ['Masalah', 'Keputusan', 'Hasil'] as const;

/**
 * Pecah narasi jadi bagian: baris `## Judul` membuka bagian baru, satu baris
 * kosong memisahkan paragraf. Teks sebelum `##` pertama menjadi bagian tanpa
 * judul (ringkasan).
 */
export function parseNarrative(text: string): NarrativeSection[] {
  if (!text.trim()) return [];
  return text
    .split(/\n(?=##\s)/g)
    .map((part) => {
      const lines = part.split('\n');
      let heading: string | null = null;
      if (/^##\s/.test((lines[0] ?? '').trim())) {
        heading = lines.shift()!.replace(/^##\s+/, '').trim();
      }
      const paragraphs = lines
        .join('\n')
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);
      return { heading, paragraphs };
    })
    .filter((section) => section.heading || section.paragraphs.length);
}

/**
 * Sisipkan judul bagian di posisi kursor, selalu di awal baris dan dengan satu
 * baris kosong di depannya. `heading` kosong menyisipkan "## " saja (kursor
 * menunggu judul yang diketik). Mengembalikan `null` bila hasilnya melebihi `max`.
 */
export function insertHeading(
  value: string,
  caret: number,
  heading: string,
  max = NARRATIVE_MAX,
): { value: string; caret: number } | null {
  const at = Math.min(Math.max(caret, 0), value.length);
  const before = value.slice(0, at);
  const after = value.slice(at);

  let lead = '';
  if (before.length > 0) {
    if (before.endsWith('\n\n')) lead = '';
    else if (before.endsWith('\n')) lead = '\n';
    else lead = '\n\n';
  }
  const block = heading ? `## ${heading}\n\n` : '## ';
  const next = before + lead + block + after.replace(/^\n{3,}/, '\n\n');
  if (next.length > max) return null;
  return { value: next, caret: before.length + lead.length + block.length };
}
