// src/pages/admin/api/assets/index.ts
import type { APIRoute } from 'astro';
import { createAsset, searchAssets, toMediaAsset } from '../../../../lib/queries';
import { assetCreateSchema } from '../../../../lib/validation/asset';

export const prerender = false;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json' },
  });

/**
 * Pustaka gambar berhalaman: `?q=` (nama file), `?filter=unused`,
 * `?limit=` (maks 96, default 48), `?offset=`. Respons: `{ items, total }`.
 */
export const GET: APIRoute = async ({ locals, url }) => {
  if (!locals.user) return new Response('Unauthorized', { status: 401 });
  const params = url.searchParams;
  try {
    const result = await searchAssets({
      q: params.get('q') ?? undefined,
      unusedOnly: params.get('filter') === 'unused',
      limit: Number(params.get('limit') ?? 48) || 48,
      offset: Number(params.get('offset') ?? 0) || 0,
    });
    return json(result);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
};

export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.user) return new Response('Unauthorized', { status: 401 });
  try {
    const body = assetCreateSchema.parse(await request.json());
    const row = await createAsset(body);
    return json(toMediaAsset(row), 201);
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 400);
  }
};
