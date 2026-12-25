// src/lib/asset-purge.ts — hapus permanen asset yang tidak dipakai (server).
import { destroyImage } from './cloudinary';
import { softDeleteAsset } from './queries';

export interface PurgeOutcome {
  id: string;
  /** Objek di Cloudinary ikut terhapus. */
  purged: boolean;
  purgeError?: string;
}

/**
 * Urutan sengaja: tandai terhapus di DB dulu (asset hilang dari pustaka dan
 * situs), baru hapus objek di Cloudinary. Kalau langkah kedua gagal, data tidak
 * rusak: asset sudah tersembunyi dan hanya file yatim yang tersisa.
 *
 * Pemanggil wajib sudah memastikan asset tidak dipakai project mana pun.
 * Mengembalikan `null` bila id tidak ada.
 */
export async function deleteAssetAndFile(id: string): Promise<PurgeOutcome | null> {
  const row = await softDeleteAsset(id);
  if (!row) return null;

  const result = await destroyImage(row.cloudinaryPublicId);
  if (result.ok) return { id, purged: true };

  console.error(`[assets] gagal menghapus ${row.cloudinaryPublicId} dari Cloudinary: ${result.error}`);
  return { id, purged: false, purgeError: result.error };
}
