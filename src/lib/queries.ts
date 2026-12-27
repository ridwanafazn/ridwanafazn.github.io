// src/lib/queries.ts — data access untuk admin (Neon via Drizzle)
import { and, asc, desc, eq, ilike, inArray, isNotNull, isNull, notInArray, or, sql } from 'drizzle-orm';
import { db } from './db';
import { buildAttention } from './attention';
import type { MediaAsset, MediaUsage } from './media-types';
import {
  users,
  portfolios,
  assets,
  profile,
  skills,
  activities,
  type PortfolioStatus,
} from '@db/schema';

export type PortfolioRow = typeof portfolios.$inferSelect;

// ─── Portfolios ──────────────────────────────────────────────────────────────

export async function listPortfolios(opts: { status?: string; limit?: number } = {}) {
  const conditions = [isNull(portfolios.deletedAt)];
  if (opts.status) conditions.push(eq(portfolios.status, opts.status as PortfolioStatus));
  return db
    .select()
    .from(portfolios)
    .where(and(...conditions))
    .orderBy(asc(portfolios.order), desc(portfolios.createdAt))
    .limit(opts.limit ?? 100);
}

export async function getPortfolio(id: string) {
  return db.select().from(portfolios).where(eq(portfolios.id, id)).limit(1).then((r) => r[0] ?? null);
}

export async function createPortfolio(data: Partial<PortfolioRow>) {
  return db.insert(portfolios).values(data as never).returning().then((r) => r[0]);
}

/**
 * Teknologi yang sudah dipakai project (tidak terhapus), paling sering dulu,
 * untuk saran di input chip Tech stack. Ejaan pertama yang ditemukan menang.
 */
export async function getTechSuggestions(): Promise<string[]> {
  const rows = await db
    .select({ techStack: portfolios.techStack })
    .from(portfolios)
    .where(isNull(portfolios.deletedAt));

  const tally = new Map<string, { label: string; count: number }>();
  for (const row of rows) {
    for (const tech of row.techStack ?? []) {
      const label = tech.trim();
      if (!label) continue;
      const key = label.toLowerCase();
      const entry = tally.get(key);
      if (entry) entry.count += 1;
      else tally.set(key, { label, count: 1 });
    }
  }
  return [...tally.values()]
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .map((entry) => entry.label);
}

/** Nilai `order` berikutnya: project baru ditaruh setelah yang terakhir. */
export async function nextPortfolioOrder(): Promise<number> {
  const [row] = await db
    .select({ max: sql<number>`coalesce(max(${portfolios.order}), -1)::int` })
    .from(portfolios)
    .where(isNull(portfolios.deletedAt));
  return (row?.max ?? -1) + 1;
}

export async function updatePortfolio(id: string, data: Partial<PortfolioRow>) {
  return db
    .update(portfolios)
    .set({ ...data, updatedAt: new Date() } as never)
    .where(eq(portfolios.id, id))
    .returning()
    .then((r) => r[0] ?? null);
}

export async function publishPortfolio(id: string) {
  return db
    .update(portfolios)
    .set({ status: 'published', publishedAt: new Date(), updatedAt: new Date() })
    .where(eq(portfolios.id, id))
    .returning()
    .then((r) => r[0] ?? null);
}

export async function archivePortfolio(id: string) {
  return db
    .update(portfolios)
    .set({ status: 'archived', publishedAt: null, updatedAt: new Date() })
    .where(eq(portfolios.id, id))
    .returning()
    .then((r) => r[0] ?? null);
}

export async function softDeletePortfolio(id: string) {
  return db
    .update(portfolios)
    .set({ deletedAt: new Date(), updatedAt: new Date() })
    .where(eq(portfolios.id, id))
    .returning()
    .then((r) => r[0] ?? null);
}

/**
 * Batalkan hapus: kosongkan `deletedAt`. Hanya baris yang memang terhapus;
 * slug tidak bisa bentrok karena baris terhapus tetap memegangnya.
 */
export async function restorePortfolio(id: string) {
  return db
    .update(portfolios)
    .set({ deletedAt: null, updatedAt: new Date() })
    .where(and(eq(portfolios.id, id), isNotNull(portfolios.deletedAt)))
    .returning()
    .then((r) => r[0] ?? null);
}

/** Simpan urutan baru: index array = nilai `order`. */
export async function reorderPortfolios(ids: string[]) {
  await Promise.all(
    ids.map((id, index) =>
      db
        .update(portfolios)
        .set({ order: index, updatedAt: new Date() })
        .where(eq(portfolios.id, id)),
    ),
  );
}

// ─── Assets ──────────────────────────────────────────────────────────────────

type AssetRow = typeof assets.$inferSelect;

// Id di jsonb `portfolios.gallery` tidak dijamin UUID (data era migrasi Sanity
// atau simpan lama). Postgres melempar 22P02 bila id non-UUID masuk ke
// `inArray`/`notInArray` pada kolom uuid, jadi saring dulu.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function toMediaAsset(row: AssetRow, usedIn: MediaUsage[] = []): MediaAsset {
  return {
    id: row.id,
    publicId: row.cloudinaryPublicId,
    name: row.originalName,
    width: row.width,
    height: row.height,
    bytes: row.bytes,
    format: row.format,
    createdAt: row.createdAt.toISOString(),
    deleted: row.deletedAt !== null,
    usedIn,
  };
}

/**
 * Peta assetId → project (tidak terhapus) yang memakainya sebagai cover atau
 * galeri. Dihitung dari tabel portfolios (puluhan baris), jadi murah.
 */
export async function getAssetUsageMap(): Promise<Map<string, MediaUsage[]>> {
  const rows = await db
    .select({
      id: portfolios.id,
      title: portfolios.title,
      coverImageId: portfolios.coverImageId,
      gallery: portfolios.gallery,
    })
    .from(portfolios)
    .where(isNull(portfolios.deletedAt));

  const usage = new Map<string, MediaUsage[]>();
  for (const project of rows) {
    const ids = new Set<string>();
    if (project.coverImageId) ids.add(project.coverImageId);
    for (const item of project.gallery ?? []) {
      if (typeof item?.assetId === 'string' && UUID_RE.test(item.assetId)) ids.add(item.assetId);
    }
    for (const assetId of ids) {
      const list = usage.get(assetId) ?? [];
      list.push({ id: project.id, title: project.title });
      usage.set(assetId, list);
    }
  }
  return usage;
}

/**
 * Pustaka gambar berhalaman. `q` mencari nama file asli dan public id;
 * `unusedOnly` hanya gambar yang tidak dipakai project mana pun.
 */
export async function searchAssets(
  opts: { q?: string; unusedOnly?: boolean; limit?: number; offset?: number } = {},
) {
  const limit = Math.min(Math.max(Math.trunc(opts.limit ?? 48), 1), 96);
  const offset = Math.max(Math.trunc(opts.offset ?? 0), 0);
  const usage = await getAssetUsageMap();

  const conditions = [isNull(assets.deletedAt)];
  const q = opts.q?.trim();
  if (q) {
    // Escape wildcard LIKE supaya "_" dan "%" dicari apa adanya.
    const pattern = `%${q.replace(/[\\%_]/g, '\\$&')}%`;
    conditions.push(
      or(ilike(assets.originalName, pattern), ilike(assets.cloudinaryPublicId, pattern))!,
    );
  }
  if (opts.unusedOnly && usage.size > 0) {
    conditions.push(notInArray(assets.id, [...usage.keys()]));
  }
  const where = and(...conditions);

  const [rows, totals] = await Promise.all([
    db
      .select()
      .from(assets)
      .where(where)
      .orderBy(desc(assets.createdAt))
      .limit(limit)
      .offset(offset),
    db.select({ n: sql<number>`count(*)::int` }).from(assets).where(where),
  ]);

  return {
    items: rows.map((row) => toMediaAsset(row, usage.get(row.id))),
    total: totals[0]?.n ?? 0,
  };
}

/** Metadata asset tertentu, termasuk yang sudah di-soft-delete (`deleted: true`). */
export async function getAssetsByIds(ids: string[]): Promise<MediaAsset[]> {
  const unique = [...new Set(ids)].filter((id) => UUID_RE.test(id));
  if (unique.length === 0) return [];
  const [rows, usage] = await Promise.all([
    db.select().from(assets).where(inArray(assets.id, unique)),
    getAssetUsageMap(),
  ]);
  return rows.map((row) => toMediaAsset(row, usage.get(row.id)));
}

export async function getAssetUsage(assetId: string): Promise<MediaUsage[]> {
  return (await getAssetUsageMap()).get(assetId) ?? [];
}

export async function getAssetUrlMap() {
  const rows = await db
    .select({ id: assets.id, publicId: assets.cloudinaryPublicId })
    .from(assets)
    .where(isNull(assets.deletedAt));
  return new Map(rows.map((r) => [r.id, r.publicId]));
}

export async function createAsset(data: Partial<typeof assets.$inferInsert>) {
  return db.insert(assets).values(data as never).returning().then((r) => r[0]);
}

export async function softDeleteAsset(id: string) {
  return db
    .update(assets)
    .set({ deletedAt: new Date() })
    .where(eq(assets.id, id))
    .returning()
    .then((r) => r[0] ?? null);
}

// ─── Profile (singleton) ─────────────────────────────────────────────────────

export async function getProfile() {
  return db.select().from(profile).limit(1).then((r) => r[0] ?? null);
}

export async function upsertProfile(data: Partial<typeof profile.$inferInsert>) {
  const existing = await getProfile();
  if (existing) {
    return db.update(profile).set(data as never).where(eq(profile.id, existing.id)).returning().then((r) => r[0]);
  }
  return db.insert(profile).values(data as never).returning().then((r) => r[0]);
}

// ─── Skills (singleton) ──────────────────────────────────────────────────────

export async function getSkills() {
  return db.select().from(skills).limit(1).then((r) => r[0] ?? null);
}

export async function upsertSkills(data: Partial<typeof skills.$inferInsert>) {
  const existing = await getSkills();
  if (existing) {
    return db.update(skills).set(data as never).where(eq(skills.id, existing.id)).returning().then((r) => r[0]);
  }
  return db.insert(skills).values(data as never).returning().then((r) => r[0]);
}

// ─── Activities ──────────────────────────────────────────────────────────────

export async function listActivities() {
  return db
    .select()
    .from(activities)
    .where(isNull(activities.deletedAt))
    .orderBy(asc(activities.order), desc(activities.createdAt))
    .limit(100);
}

export async function createActivity(data: Partial<typeof activities.$inferInsert>) {
  return db.insert(activities).values(data as never).returning().then((r) => r[0]);
}

export async function updateActivity(id: string, data: Partial<typeof activities.$inferInsert>) {
  return db
    .update(activities)
    .set({ ...data, updatedAt: new Date() } as never)
    .where(eq(activities.id, id))
    .returning()
    .then((r) => r[0] ?? null);
}

export async function softDeleteActivity(id: string) {
  return db
    .update(activities)
    .set({ deletedAt: new Date() })
    .where(eq(activities.id, id))
    .returning()
    .then((r) => r[0] ?? null);
}

// ─── Users (bootstrap admin) ─────────────────────────────────────────────────

export async function listUsers() {
  return db.select().from(users).limit(50);
}

// ─── Dashboard stats ─────────────────────────────────────────────────────────

/** Project yang perlu dilengkapi + asset yatim, untuk bagian "Perlu perhatian". */
export async function getAttentionReport() {
  const [projects, assetRows] = await Promise.all([
    db
      .select({
        id: portfolios.id,
        title: portfolios.title,
        status: portfolios.status,
        coverImageId: portfolios.coverImageId,
        gallery: portfolios.gallery,
        links: portfolios.links,
        longDescription: portfolios.longDescription,
      })
      .from(portfolios)
      .where(isNull(portfolios.deletedAt))
      .orderBy(asc(portfolios.order), desc(portfolios.createdAt)),
    db.select({ id: assets.id }).from(assets).where(isNull(assets.deletedAt)),
  ]);
  return buildAttention(projects, new Set(assetRows.map((row) => row.id)));
}

export async function getAdminStats() {
  const [p] = await db
    .select({
      total: sql<number>`count(*)::int`,
      published: sql<number>`(count(*) filter (where ${portfolios.status} = 'published'))::int`,
      draft: sql<number>`(count(*) filter (where ${portfolios.status} = 'draft'))::int`,
    })
    .from(portfolios)
    .where(isNull(portfolios.deletedAt));

  const [a] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(assets)
    .where(isNull(assets.deletedAt));

  const [act] = await db
    .select({ n: sql<number>`count(*)::int` })
    .from(activities)
    .where(isNull(activities.deletedAt));

  return {
    portfolios: p?.total ?? 0,
    published: p?.published ?? 0,
    draft: p?.draft ?? 0,
    assets: a?.n ?? 0,
    activities: act?.n ?? 0,
  };
}
