// src/lib/validation/errors.ts — ubah error validasi/DB jadi respons API yang
// bisa ditampilkan per field di form admin. Murni (tanpa import astro:*).
import { ZodError } from 'zod';

export interface FieldIssue {
  path: (string | number)[];
  message: string;
}

export interface ApiFailureBody {
  /** Ringkasan satu baris untuk toast / konsumen lama (`readApiError`). */
  error: string;
  issues?: FieldIssue[];
  /** Nama field (path[0]) → pesan yang sudah digabung. */
  fields?: Record<string, string>;
}

const LABELS: Record<string, string> = {
  title: 'Judul',
  slug: 'Slug',
  role: 'Peran',
  description: 'Deskripsi',
  longDescription: 'Narasi',
  techStack: 'Tech stack',
  highlights: 'Highlights',
  links: 'Links',
  coverImageId: 'Cover',
  gallery: 'Galeri',
  status: 'Status',
  order: 'Urutan',
};

const ITEM_LABELS: Record<string, string> = {
  links: 'Link',
  highlights: 'Highlight',
  techStack: 'Teknologi',
  gallery: 'Gambar',
};

const PROPERTY_LABELS: Record<string, string> = {
  label: 'label',
  url: 'URL',
  icon: 'ikon',
  assetId: 'gambar',
  caption: 'caption',
  alt: 'teks alt',
};

type RawIssue = {
  code: string;
  path: PropertyKey[];
  message: string;
  origin?: string;
  format?: string;
  minimum?: number | bigint;
  maximum?: number | bigint;
};

function unit(origin?: string) {
  return origin === 'array' || origin === 'set' ? 'item' : 'karakter';
}

function describe(issue: RawIssue, field: string): string {
  const min = Number(issue.minimum);
  const max = Number(issue.maximum);

  switch (issue.code) {
    case 'too_small':
      if (issue.origin === 'array' && field === 'techStack') return `Isi minimal ${min} teknologi`;
      if (issue.origin === 'string' && min <= 1) return 'Wajib diisi';
      return `Minimal ${min} ${unit(issue.origin)}`;
    case 'too_big':
      return `Maksimal ${max} ${unit(issue.origin)}`;
    case 'invalid_format':
      if (issue.format === 'regex' && field === 'slug') {
        return 'Hanya huruf kecil, angka, dan tanda hubung (-)';
      }
      if (issue.format === 'url') return 'URL tidak valid (awali dengan https://)';
      if (issue.format === 'uuid') return 'ID tidak valid';
      return 'Format tidak valid';
    case 'invalid_type':
      // Pesan bawaan Zod memuat "undefined" bila field tidak dikirim.
      return /undefined/.test(issue.message) ? 'Wajib diisi' : 'Format tidak valid';
    default:
      return issue.message;
  }
}

// "Wajib diisi" → "wajib diisi", tetapi singkatan ("URL tidak valid") dibiarkan.
const lowerFirst = (text: string) => (/^[A-Z]{2}/.test(text) ? text : text.charAt(0).toLowerCase() + text.slice(1));

/** Terjemahkan satu issue Zod jadi kalimat pendek, dengan petunjuk item (mis. "Link ke-2"). */
export function translateIssue(issue: RawIssue): FieldIssue {
  const path = issue.path.filter((p): p is string | number => typeof p !== 'symbol');
  const field = String(path[0] ?? '');
  const text = describe(issue, field);

  const [, index, property] = path;
  const itemLabel = ITEM_LABELS[field];
  let message = text;
  if (typeof index === 'number' && itemLabel) {
    const where = `${itemLabel} ke-${index + 1}`;
    const what = typeof property === 'string' ? PROPERTY_LABELS[property] : undefined;
    message = what ? `${where}, ${what}: ${lowerFirst(text)}` : `${where}: ${lowerFirst(text)}`;
  }
  return { path, message };
}

function groupFields(issues: FieldIssue[]): Record<string, string> {
  const grouped = new Map<string, string[]>();
  for (const issue of issues) {
    const key = String(issue.path[0] ?? '_');
    const list = grouped.get(key) ?? [];
    if (!list.includes(issue.message)) list.push(issue.message);
    grouped.set(key, list);
  }
  return Object.fromEntries([...grouped].map(([key, list]) => [key, list.join('; ')]));
}

function summarize(fields: Record<string, string>): string {
  return Object.entries(fields)
    .map(([key, message]) => `${LABELS[key] ?? key}: ${message}`)
    .join('; ');
}

function issuesBody(issues: FieldIssue[]): ApiFailureBody {
  const fields = groupFields(issues);
  return { error: summarize(fields) || 'Isian belum valid', issues, fields };
}

// Drizzle bisa membungkus error driver di `cause`; cek keduanya.
function pgField(err: unknown, key: 'code' | 'constraint' | 'detail'): string {
  const e = err as { [k: string]: unknown; cause?: { [k: string]: unknown } } | null;
  const value = e?.[key] ?? e?.cause?.[key];
  return typeof value === 'string' ? value : '';
}

/**
 * Ubah error apa pun dari handler admin jadi `{ status, body }`.
 * ZodError → 400 per field; pelanggaran unik slug (Postgres 23505) → 409 di field `slug`.
 */
export function toApiFailure(err: unknown): { status: number; body: ApiFailureBody } {
  if (err instanceof ZodError || (err as { name?: string })?.name === 'ZodError') {
    const issues = (err as ZodError).issues.map((issue) => translateIssue(issue as RawIssue));
    return { status: 400, body: issuesBody(issues) };
  }

  if (err instanceof SyntaxError) {
    return { status: 400, body: { error: 'Isi permintaan bukan JSON yang valid' } };
  }

  if (pgField(err, 'code') === '23505') {
    const hint = `${pgField(err, 'constraint')} ${pgField(err, 'detail')} ${(err as Error)?.message ?? ''}`;
    if (/slug/i.test(hint)) {
      return { status: 409, body: issuesBody([{ path: ['slug'], message: 'Slug sudah dipakai project lain' }]) };
    }
    return { status: 409, body: { error: 'Data dengan nilai yang sama sudah ada' } };
  }

  return {
    status: 400,
    body: { error: err instanceof Error ? err.message : String(err) },
  };
}

export function failureResponse(err: unknown): Response {
  const { status, body } = toApiFailure(err);
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}
