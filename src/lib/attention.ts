// src/lib/attention.ts — sinyal "perlu perhatian" untuk dashboard admin.
//
// Murni (tanpa DB) supaya bisa diuji lewat node: `getAttentionReport()` di
// queries.ts hanya mengambil baris, lalu menyerahkannya ke sini.

export type AttentionKey = 'broken' | 'cover' | 'gallery' | 'narrative' | 'links';
export type AttentionLevel = 'warn' | 'info';

export interface AttentionInput {
  id: string;
  title: string;
  status: 'draft' | 'published' | 'archived';
  coverImageId: string | null;
  gallery: { assetId?: unknown }[] | null;
  links: unknown[] | null;
  longDescription: string | null;
}

export interface AttentionIssue {
  key: AttentionKey;
  level: AttentionLevel;
  label: string;
}

export interface ProjectAttention {
  id: string;
  title: string;
  status: AttentionInput['status'];
  issues: AttentionIssue[];
}

export interface AttentionReport {
  /** Project yang punya masalah, paling mendesak dulu. */
  projects: ProjectAttention[];
  /** Jumlah project dengan minimal satu masalah `warn`. */
  warnCount: number;
  drafts: number;
  /** Gambar yang tidak dipakai project mana pun (tidak terhapus). */
  unusedAssets: number;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const ISSUE: Record<AttentionKey, AttentionIssue> = {
  broken: { key: 'broken', level: 'warn', label: 'Gambar hilang' },
  cover: { key: 'cover', level: 'warn', label: 'Tanpa cover' },
  gallery: { key: 'gallery', level: 'info', label: 'Tanpa galeri' },
  narrative: { key: 'narrative', level: 'info', label: 'Tanpa narasi' },
  links: { key: 'links', level: 'info', label: 'Tanpa link' },
};

/**
 * @param projects  semua project yang tidak terhapus, urut sesuai daftar admin
 * @param assetIds  id semua asset yang tidak terhapus
 *
 * Aturan:
 *  - Gambar hilang (cover/galeri menunjuk asset terhapus atau id bukan UUID):
 *    semua status kecuali arsip, karena tampil rusak begitu dipublish.
 *  - Cover, galeri, narasi, link: hanya project published (yang dilihat
 *    pengunjung). Draft yang sedang digarap tidak perlu ditegur.
 */
export function buildAttention(
  projects: readonly AttentionInput[],
  assetIds: ReadonlySet<string>,
): AttentionReport {
  const used = new Set<string>();
  const flagged: ProjectAttention[] = [];
  let drafts = 0;

  for (const project of projects) {
    const gallery = Array.isArray(project.gallery) ? project.gallery : [];
    if (project.coverImageId) used.add(project.coverImageId);
    for (const item of gallery) {
      if (typeof item?.assetId === 'string' && UUID_RE.test(item.assetId)) used.add(item.assetId);
    }

    if (project.status === 'draft') drafts += 1;
    if (project.status === 'archived') continue;

    const issues: AttentionIssue[] = [];
    const coverBroken = Boolean(project.coverImageId) && !assetIds.has(project.coverImageId!);
    const galleryBroken = gallery.some(
      (item) => typeof item?.assetId !== 'string' || !UUID_RE.test(item.assetId) || !assetIds.has(item.assetId),
    );
    if (coverBroken || galleryBroken) issues.push(ISSUE.broken);

    if (project.status === 'published') {
      if (!project.coverImageId) issues.push(ISSUE.cover);
      if (gallery.length === 0) issues.push(ISSUE.gallery);
      if (!project.longDescription?.trim()) issues.push(ISSUE.narrative);
      if (!Array.isArray(project.links) || project.links.length === 0) issues.push(ISSUE.links);
    }

    if (issues.length) flagged.push({ id: project.id, title: project.title, status: project.status, issues });
  }

  const warnOf = (p: ProjectAttention) => p.issues.filter((i) => i.level === 'warn').length;
  // sort() stabil: sesama setara tetap mengikuti urutan daftar admin.
  flagged.sort((a, b) => warnOf(b) - warnOf(a) || b.issues.length - a.issues.length);

  let unusedAssets = 0;
  for (const id of assetIds) if (!used.has(id)) unusedAssets += 1;

  return {
    projects: flagged,
    warnCount: flagged.filter((p) => warnOf(p) > 0).length,
    drafts,
    unusedAssets,
  };
}
