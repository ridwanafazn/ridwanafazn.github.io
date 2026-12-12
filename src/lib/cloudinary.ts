// src/lib/cloudinary.ts — signed upload, hapus objek, transform URL (tanpa SDK)
import {
  CLOUDINARY_API_KEY,
  CLOUDINARY_API_SECRET,
  CLOUDINARY_CLOUD_NAME,
  CLOUDINARY_UPLOAD_PRESET,
} from 'astro:env/server';
import { signCloudinary } from './cloudinary-sign';

export function signUploadParams(folder = 'portfolio') {
  const timestamp = Math.floor(Date.now() / 1000);
  const params: Record<string, string | number> = {
    timestamp,
    folder,
    upload_preset: CLOUDINARY_UPLOAD_PRESET,
  };
  const signature = signCloudinary(params, CLOUDINARY_API_SECRET);
  return { ...params, signature, api_key: CLOUDINARY_API_KEY };
}

export type DestroyResult = { ok: true; result: string } | { ok: false; error: string };

/**
 * Hapus objek gambar dari Cloudinary (permanen, CDN di-invalidate). Tidak
 * pernah melempar. "not found" dianggap berhasil: objeknya memang sudah tiada.
 */
export async function destroyImage(publicId: string): Promise<DestroyResult> {
  const params = {
    public_id: publicId,
    timestamp: Math.floor(Date.now() / 1000),
    invalidate: true,
  };
  const body = new URLSearchParams({
    public_id: params.public_id,
    timestamp: String(params.timestamp),
    invalidate: 'true',
    api_key: CLOUDINARY_API_KEY,
    signature: signCloudinary(params, CLOUDINARY_API_SECRET),
  });

  try {
    const res = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/destroy`, {
      method: 'POST',
      body,
    });
    const json = (await res.json().catch(() => ({}))) as {
      result?: string;
      error?: { message?: string };
    };
    if (res.ok && (json.result === 'ok' || json.result === 'not found')) {
      return { ok: true, result: json.result };
    }
    return { ok: false, error: json.error?.message ?? json.result ?? `HTTP ${res.status}` };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : String(err) };
  }
}

export function getTransformUrl(
  publicId: string,
  opts: { w?: number; h?: number; q?: string; f?: string; c?: string } = {},
) {
  const parts = [`c_${opts.c ?? 'scale'}`, `q_${opts.q ?? 'auto'}`, `f_${opts.f ?? 'auto'}`];
  if (opts.w) parts.push(`w_${opts.w}`);
  if (opts.h) parts.push(`h_${opts.h}`);
  return `https://res.cloudinary.com/${CLOUDINARY_CLOUD_NAME}/image/upload/${parts.join(',')}/${publicId}`;
}
