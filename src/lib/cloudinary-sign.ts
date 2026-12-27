// src/lib/cloudinary-sign.ts — tanda tangan permintaan Cloudinary (murni, tanpa astro:*).
import { createHash } from 'node:crypto';

export type SignParams = Record<string, string | number | boolean>;

/**
 * SHA-1 atas parameter yang diurutkan alfabet (`k=v` digabung `&`) ditambah
 * API secret. Jangan sertakan `file`, `cloud_name`, `resource_type`, `api_key`.
 * Diverifikasi terhadap contoh di dokumentasi Cloudinary (secret `abcd`).
 */
export function signCloudinary(params: SignParams, apiSecret: string): string {
  const toSign =
    Object.keys(params)
      .sort()
      .map((key) => `${key}=${params[key]}`)
      .join('&') + apiSecret;
  return createHash('sha1').update(toSign).digest('hex');
}
