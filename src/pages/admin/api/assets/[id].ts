// src/pages/admin/api/assets/[id].ts
import type { APIRoute } from 'astro';
import { deleteAssetAndFile } from '../../../../lib/asset-purge';
import { getAssetUsage, softDeleteAsset } from '../../../../lib/queries';

export const prerender = false;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

/**
 * Hapus asset.
 * - Tidak dipakai project: hapus permanen (tandai terhapus di DB + objek
 *   Cloudinary dihapus). Tidak bisa dikembalikan.
 * - Masih dipakai: ditolak (409 + daftar project) kecuali klien mengirim
 *   `?force=1` setelah konfirmasi. Dengan force hanya ditandai terhapus di DB;
 *   objek Cloudinary dibiarkan supaya bisa dipulihkan.
 * Respons sukses: `{ deleted: true, purged }` (+ `purgeError` bila file gagal dihapus).
 */
export const DELETE: APIRoute = async ({ params, locals, url }) => {
  if (!locals.user) return new Response('Unauthorized', { status: 401 });
  const id = params.id ?? '';
  if (!UUID.test(id)) return json({ error: 'ID asset tidak valid' }, 400);

  try {
    const usedIn = await getAssetUsage(id);
    if (usedIn.length > 0) {
      if (url.searchParams.get('force') !== '1') {
        return json({ error: 'Asset masih dipakai project', usedIn }, 409);
      }
      const row = await softDeleteAsset(id);
      if (!row) return json({ error: 'Asset tidak ditemukan' }, 404);
      return json({ deleted: true, purged: false }, 200);
    }

    const outcome = await deleteAssetAndFile(id);
    if (!outcome) return json({ error: 'Asset tidak ditemukan' }, 404);
    return json({ deleted: true, purged: outcome.purged, purgeError: outcome.purgeError }, 200);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
};
