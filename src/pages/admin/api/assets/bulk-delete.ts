// src/pages/admin/api/assets/bulk-delete.ts — hapus permanen banyak asset sekaligus
import type { APIRoute } from 'astro';
import { z } from 'zod';
import { deleteAssetAndFile } from '../../../../lib/asset-purge';
import { getAssetUsageMap } from '../../../../lib/queries';
import { failureResponse } from '../../../../lib/validation/errors';

export const prerender = false;

const MAX_IDS = 100;
const CONCURRENCY = 4;

const bodySchema = z.object({
  ids: z.array(z.string().uuid()).min(1).max(MAX_IDS),
});

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

/**
 * Hanya asset yang tidak dipakai project mana pun yang dihapus (tanpa opsi
 * force): yang masih dipakai dilewati dan dilaporkan di `skipped`.
 */
export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.user) return new Response('Unauthorized', { status: 401 });

  try {
    const { ids } = bodySchema.parse(await request.json());
    const unique = [...new Set(ids)];
    const usage = await getAssetUsageMap();

    const skipped: { id: string; usedIn: { id: string; title: string }[] }[] = [];
    const todo: string[] = [];
    for (const id of unique) {
      const usedIn = usage.get(id);
      if (usedIn?.length) skipped.push({ id, usedIn });
      else todo.push(id);
    }

    let deleted = 0;
    let purged = 0;
    const missing: string[] = [];
    const failed: { id: string; error: string }[] = [];

    let cursor = 0;
    const worker = async () => {
      while (cursor < todo.length) {
        const id = todo[cursor++];
        try {
          const outcome = await deleteAssetAndFile(id);
          if (!outcome) {
            missing.push(id);
            continue;
          }
          deleted++;
          if (outcome.purged) purged++;
          else failed.push({ id, error: outcome.purgeError ?? 'file Cloudinary tidak terhapus' });
        } catch (err) {
          failed.push({ id, error: err instanceof Error ? err.message : String(err) });
        }
      }
    };
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, todo.length) }, worker));

    return json({ deleted, purged, skipped, missing, failed });
  } catch (err) {
    return failureResponse(err);
  }
};
