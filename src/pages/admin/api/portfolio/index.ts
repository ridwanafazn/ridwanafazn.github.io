// src/pages/admin/api/portfolio/index.ts
import type { APIRoute } from 'astro';
import { listPortfolios, createPortfolio, nextPortfolioOrder } from '../../../../lib/queries';
import { portfolioCreateSchema } from '../../../../lib/validation/portfolio';
import { failureResponse } from '../../../../lib/validation/errors';

export const prerender = false;

export const GET: APIRoute = async ({ locals, url }) => {
  if (!locals.user) return new Response('Unauthorized', { status: 401 });
  const status = url.searchParams.get('status') ?? undefined;
  try {
    const rows = await listPortfolios({ status });
    // `?lite=1` (palet Ctrl+K): hanya yang dibutuhkan untuk mencari dan membuka,
    // tanpa narasi, galeri, dan link.
    const body =
      url.searchParams.get('lite') === '1'
        ? rows.map(({ id, title, slug, role, status }) => ({ id, title, slug, role, status }))
        : rows;
    return new Response(JSON.stringify(body), { headers: { 'content-type': 'application/json' } });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { 'content-type': 'application/json' },
    });
  }
};

export const POST: APIRoute = async ({ request, locals }) => {
  if (!locals.user) return new Response('Unauthorized', { status: 401 });
  try {
    const body = (await request.json()) as Record<string, unknown> | null;
    const data = portfolioCreateSchema.parse(body);
    // Form tidak lagi mengirim urutan: project baru masuk paling akhir
    // (urutan diatur dengan seret di daftar project).
    const order = body && 'order' in body ? data.order : await nextPortfolioOrder();
    const row = await createPortfolio({ ...data, order });
    return new Response(JSON.stringify(row), {
      status: 201,
      headers: { 'content-type': 'application/json' },
    });
  } catch (err) {
    return failureResponse(err);
  }
};
