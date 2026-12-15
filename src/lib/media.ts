// src/lib/media.ts — helper client untuk pustaka gambar admin.
// Dipakai island MediaPicker/MediaLibrary dan halaman /admin/assets.
// Jangan import modul server-only (astro:env/server, cloudinary.ts) di sini.
import type { MediaAsset } from './media-types';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

/** Thumbnail utuh (tanpa crop) supaya screenshot portrait tetap dikenali. */
export function thumbUrl(cloudName: string, publicId: string, w = 360, h = 270): string {
  return `https://res.cloudinary.com/${cloudName}/image/upload/c_fit,w_${w},h_${h},q_auto,f_auto/${publicId}`;
}

/** Thumbnail terpotong untuk kotak berrasio tetap (banner 16:9). */
export function fillUrl(cloudName: string, publicId: string, w = 640, h = 360): string {
  return `https://res.cloudinary.com/${cloudName}/image/upload/c_fill,w_${w},h_${h},g_auto,q_auto,f_auto/${publicId}`;
}

/** Nama tampil: nama file asli, atau segmen terakhir public id. */
export function displayName(asset: Pick<MediaAsset, 'name' | 'publicId'>): string {
  return asset.name || asset.publicId.split('/').pop() || asset.publicId;
}

/** Nama tanpa ekstensi, sama dengan fallback caption di halaman publik. */
export function captionFallback(asset: Pick<MediaAsset, 'publicId'>): string {
  const last = asset.publicId.split('/').pop() ?? asset.publicId;
  return last.replace(/\.[^.]+$/, '');
}

export function formatBytes(bytes?: number | null): string {
  if (!bytes) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function dimensionsLabel(asset: Pick<MediaAsset, 'width' | 'height'>): string {
  return asset.width && asset.height ? `${asset.width}×${asset.height}` : '';
}

export function isLandscape(asset: Pick<MediaAsset, 'width' | 'height'>): boolean {
  return Boolean(asset.width && asset.height && asset.width >= asset.height);
}

/**
 * Ubah respons error API jadi teks yang bisa dibaca. Menangani `{ error }`,
 * `{ message }`, dan daftar issue Zod (JSON array) milik endpoint admin.
 */
export async function readApiError(res: Response): Promise<string> {
  return parseApiError(await res.text().catch(() => ''), res.status);
}

/** Versi murni dari `readApiError` (teks respons → pesan), supaya bisa dipakai ulang. */
export function parseApiError(text: string, status: number): string {
  let message = text;
  try {
    const body = JSON.parse(text);
    if (typeof body?.error === 'string') message = body.error;
    else if (typeof body?.message === 'string') message = body.message;
  } catch {
    // bukan JSON: pakai teks apa adanya
  }
  try {
    const issues = JSON.parse(message);
    if (Array.isArray(issues) && issues.every((i) => i && typeof i.message === 'string')) {
      return issues
        .map((i) => (Array.isArray(i.path) && i.path.length ? `${i.path.join('.')}: ` : '') + i.message)
        .join('; ');
    }
  } catch {
    // bukan daftar issue Zod
  }
  return message.slice(0, 240) || `HTTP ${status}`;
}

export function validateImage(file: File): string | null {
  if (!file.type.startsWith('image/')) return 'bukan file gambar';
  if (file.size > MAX_UPLOAD_BYTES) return 'lebih dari 10 MB';
  return null;
}

export interface UploadHandlers {
  onStart?(file: File): void;
  onDone?(file: File, asset: MediaAsset): void;
  onError?(file: File, message: string): void;
}

async function uploadOne(
  file: File,
  cloudName: string,
  sign: Record<string, string | number>,
): Promise<MediaAsset> {
  const form = new FormData();
  for (const [key, value] of Object.entries(sign)) form.append(key, String(value));
  form.append('file', file);

  const cloudRes = await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`, {
    method: 'POST',
    body: form,
  });
  if (!cloudRes.ok) throw new Error((await cloudRes.text()).slice(0, 180));
  const uploaded = await cloudRes.json();

  const saveRes = await fetch('/admin/api/assets', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      cloudinaryPublicId: uploaded.public_id,
      originalName: file.name,
      mimeType: uploaded.resource_type === 'image' ? `image/${uploaded.format}` : undefined,
      width: uploaded.width,
      height: uploaded.height,
      bytes: uploaded.bytes,
      format: uploaded.format,
      folder: 'portfolio',
    }),
  });
  if (!saveRes.ok) throw new Error(await readApiError(saveRes));
  return (await saveRes.json()) as MediaAsset;
}

/**
 * Upload banyak gambar: satu signature per batch, maksimal `concurrency`
 * upload paralel. Tidak pernah melempar; kegagalan dilaporkan per file.
 */
export async function uploadImages(
  files: File[],
  cloudName: string,
  handlers: UploadHandlers = {},
  concurrency = 3,
): Promise<{ assets: MediaAsset[]; failures: { name: string; message: string }[] }> {
  const assets: MediaAsset[] = [];
  const failures: { name: string; message: string }[] = [];
  const fail = (file: File, message: string) => {
    failures.push({ name: file.name, message });
    handlers.onError?.(file, message);
  };

  const valid: File[] = [];
  for (const file of files) {
    const problem = validateImage(file);
    if (problem) fail(file, problem);
    else valid.push(file);
  }
  if (valid.length === 0) return { assets, failures };

  let sign: Record<string, string | number>;
  try {
    const signRes = await fetch('/admin/api/assets/sign-upload', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ folder: 'portfolio' }),
    });
    if (!signRes.ok) throw new Error(await readApiError(signRes));
    sign = await signRes.json();
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    for (const file of valid) fail(file, `signature gagal: ${message}`);
    return { assets, failures };
  }

  let cursor = 0;
  const worker = async () => {
    while (cursor < valid.length) {
      const file = valid[cursor++];
      handlers.onStart?.(file);
      try {
        const asset = await uploadOne(file, cloudName, sign);
        assets.push(asset);
        handlers.onDone?.(file, asset);
      } catch (err) {
        fail(file, err instanceof Error ? err.message : String(err));
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, valid.length) }, worker));
  return { assets, failures };
}
