# TRD — Technical Requirements Document
## Portofx v2: Astro 7 Static + per-route SSR + Neon + Custom Admin Panel

> **Version**: 1.2 (koreksi Astro 7 / Cloudflare Workers / Better Auth)
> **Status**: ✅ **Implemented** — spec awal, dengan koreksi di §4.3/§4.4 dan §7 yang tidak sesuai implementasi.
> **Stack**: Astro 7.4.5, Drizzle ORM 0.45.4, Neon Postgres 1.2.0, Better Auth 1.7.20, Cloudinary, Cloudflare Workers 14.4.7, Preact 10.28 (`@astrojs/preact` compat untuk island React Bits)

> **Reality check (2026-11-15):**
> - Public punya **satu island Preact compat** (`ProjectTrail.tsx`, desktop-only) untuk ImageTrail; admin tetap **Astro components**. Tidak ada React penuh. Motion halaman publik memakai **GSAP** (ScrollTrigger + SplitText) lewat dynamic import di `src/scripts/motion.ts` (sejak 2026-12-06).
> - Rate limit login, CSP, HSTS **sudah diimplementasikan** (lihat §7). RBAC, Sentry, Resend, `@astrojs/sitemap` tidak dipakai.
> - KV hanya binding `SESSION`; tidak ada namespace `RATE_LIMIT` (rate limit memakai binding `LOGIN_RATE_LIMIT`).
> - `AUTH_COOKIE_*` di `wrangler.jsonc` tidak dibaca `src/lib/auth.ts`.

> **Koreksi penting dibanding v1.0:**
> - `output: 'hybrid'` **sudah dihapus** di Astro 7 → pakai `output: 'static'` + `export const prerender = false` per route.
> - `Lucia` **deprecated** → pakai **Better Auth**.
> - `argon2` **tidak jalan di Workers** → pakai **scrypt** (`@noble/hashes`, sudah dibawa Better Auth).
> - `@astrojs/cloudflare` v14 **tidak mendukung Cloudflare Pages** → pakai **Cloudflare Workers** (`wrangler deploy`).
> - `wrangler.toml` → **`wrangler.jsonc`**, `main = "@astrojs/cloudflare/entrypoints/server"`.
> - Secrets **tidak boleh** di `[vars]` → `wrangler secret put`.

> **Koreksi v1.2 (state aktual, 2026-11-11):**
> - **Public pages sekarang SSR + edge cache 60s** (`s-maxage=60`), bukan prerendered — agar edit admin langsung tampil.
> - Cache HTML diimplementasikan di `src/middleware.ts` via `caches.default`.
> - Middleware juga memasang security headers (CSP, HSTS, nosniff, referrer/permissions policy), `no-store` untuk admin/preview/API, dan rate limit login (`LOGIN_RATE_LIMIT`).
> - Sitemap: **`/sitemap.xml`** (SSR + cache 60s, bukan `sitemap-index.xml`).
> - `/preview/*` wajib login (guard middleware yang sama dengan admin).
> - Sanity **sudah dihapus**; data di Neon. Admin panel & galeri sudah jalan.
> - Detail state: **`docs/HANDOFF.md`**.

---

## 1. Arsitektur Sistem (Detail)

### 1.1 Deployment Topology

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              INTERNET                                        │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
                                      ▼
┌─────────────────────────────────────────────────────────────────────────────┐
│                        CLOUDFLARE EDGE NETWORK                               │
│  ┌─────────────────────────────────────────────────────────────────────┐    │
│  │              CLOUDFLARE WORKERS (Astro 7.4.5)                       │    │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐              │    │
│  │  │ Public Pages │  │  /admin/*    │  │ /preview/*   │              │    │
│  │  │  (SSR+cache) │  │  (SSR)       │  │  (SSR)       │              │    │
│  │  │  HTML 60s    │  │  Better Auth │  │  Auth guard  │              │    │
│  │  │  Drizzle/Neon│  │  Drizzle/Neon│  │  Drizzle/Neon│              │    │
│  │  └──────────────┘  └──────────────┘  └──────────────┘              │    │
│  └─────────────────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────────────────┘
                                      │
              ┌───────────────────────┼───────────────────────┐
              ▼                       ▼                       ▼
┌─────────────────────┐   ┌─────────────────────┐   ┌─────────────────────┐
│   NEON POSTGRES     │   │    CLOUDINARY       │   │  CLOUDFLARE KV      │
│   (Primary DB)      │   │    (Asset CDN)      │   │  (SESSION only)     │
│   - Drizzle ORM     │   │   - Signed Upload   │   │   Session cache     │
│   - Branch per env  │   │   - Transform URL   │   │                     │
│   - HTTP Driver     │   │   - Auto WebP/AVIF  │   │                     │
└─────────────────────┘   └─────────────────────┘   └─────────────────────┘
```

### 1.2 Request Flow

#### Public Page (Prerendered) — `/`, `/projects`, `/projects/[id]`
```
User → Cloudflare Edge → Static Assets (ASSETS binding) → 200 OK (HTML)
                                    ↑
                              Build time: `astro build`
                              Generates static files ke `dist/`
                              Deploy via `wrangler deploy`
```

#### Admin Page (SSR) — `/admin/portfolio`
```
User → Cloudflare Edge → Worker (Astro SSR)
                    │
                    ├── Middleware: Better Auth session
                    │       ├── Valid → locals.user = user, continue
                    │       └── Invalid → Redirect /admin/login
                    │
                    ├── Route: /admin/portfolio
                    │       ├── Drizzle query Neon (HTTP)
                    │       ├── Render AdminLayout + React Islands
                    │       └── Return HTML + Hydration script
                    │
                    └── Response → User
```

#### Preview Page (SSR) — `/preview/portfolio/[slug]`
```
User → Cloudflare Edge → Worker (Astro SSR)
                    │
                    ├── Middleware: Optional auth (preview bisa public dengan secret token)
                    │
                    ├── Route: /preview/portfolio/[slug]
                    │       ├── Query Neon: portfolio WHERE slug = $1 AND status = 'draft'
                    │       ├── If found → Render Public Layout + Data
                    │       ├── Inject banner "MODE PREVIEW" + toolbar "Kembali ke Edit"
                    │       └── Return HTML
                    │
                    └── Response → User
```

---

## 2. Database Schema (Drizzle ORM)

### 2.1 Enum & Type Definitions

```typescript
// db/schema/enums.ts
export const PortfolioStatus = ['draft', 'published', 'archived'] as const;
export type PortfolioStatus = typeof PortfolioStatus[number];

export const BlockType = [
  'hero', 'gallery', 'text', 'video', 'embed', 'tech_stack', 'links', 'divider'
] as const;
export type BlockType = typeof BlockType[number];

export const ActivityType = ['Volunteer', 'Publication', 'Leadership'] as const;
export type ActivityType = typeof ActivityType[number];

export const UserRole = ['admin', 'editor'] as const;
export type UserRole = typeof UserRole[number];
```

### 2.2 Auth Tables (Better Auth compatible)

```typescript
// db/schema/auth.ts
import { pgTable, uuid, varchar, text, boolean, timestamp, index, uniqueIndex } from 'drizzle-orm/pg-core';
import { UserRole } from './enums';

export const users = pgTable('users', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 100 }),
  email: varchar('email', { length: 255 }).notNull(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  role: varchar('role', { length: 20 }).$type<UserRole>().default('admin').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  uniqueIndex('users_email_idx').on(t.email),
]);

export const sessions = pgTable('sessions', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  token: varchar('token', { length: 255 }).notNull().unique(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  ipAddress: varchar('ip_address', { length: 64 }),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index('sessions_user_id_idx').on(t.userId),
  index('sessions_token_idx').on(t.token),
  index('sessions_expires_at_idx').on(t.expiresAt),
]);

export const accounts = pgTable('accounts', {
  id: varchar('id', { length: 255 }).primaryKey(),
  userId: uuid('user_id').references(() => users.id, { onDelete: 'cascade' }).notNull(),
  accountId: varchar('account_id', { length: 255 }).notNull(),
  providerId: varchar('provider_id', { length: 100 }).notNull(),
  password: text('password'), // scrypt hash (Better Auth)
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  idToken: text('id_token'),
  accessTokenExpiresAt: timestamp('access_token_expires_at', { withTimezone: true }),
  refreshTokenExpiresAt: timestamp('refresh_token_expires_at', { withTimezone: true }),
  scope: text('scope'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index('accounts_user_id_idx').on(t.userId),
  uniqueIndex('accounts_provider_account_idx').on(t.providerId, t.accountId),
]);

export const verifications = pgTable('verifications', {
  id: varchar('id', { length: 255 }).primaryKey(),
  identifier: varchar('identifier', { length: 255 }).notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index('verifications_identifier_idx').on(t.identifier),
  index('verifications_expires_at_idx').on(t.expiresAt),
]);
```

### 2.3 Portfolio Tables (Fase 1: flat + cover + gallery)

```typescript
// db/schema/portfolio.ts
import { pgTable, uuid, varchar, text, timestamp, integer, boolean, jsonb, index, pgEnum } from 'drizzle-orm/pg-core';
import { PortfolioStatus, BlockType } from './enums';

const statusEnum = pgEnum('portfolio_status', PortfolioStatus);
const blockTypeEnum = pgEnum('block_type', BlockType);

export const portfolios = pgTable('portfolios', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: varchar('slug', { length: 180 }).unique().notNull(),
  title: varchar('title', { length: 200 }).notNull(),
  role: varchar('role', { length: 100 }).notNull(),
  description: text('description').notNull(),
  longDescription: text('long_description'),
  coverImageId: uuid('cover_image_id').references(() => assets.id, { onDelete: 'set null' }),
  gallery: jsonb('gallery').$type<{
    assetId: string;
    caption?: string;
    alt?: string;
  }[]>().default([]),
  techStack: text('tech_stack').array().default([]).notNull(),
  highlights: text('highlights').array().default([]).notNull(),
  links: jsonb('links').$type<{
    label: string;
    url: string;
    icon: string;
  }[]>().default([]),
  isTopProject: boolean('is_top_project').default(false).notNull(),
  status: statusEnum('status').default('draft').notNull(),
  category: varchar('category', { length: 20 }).$type<PortfolioCategory>().default('exploration').notNull(), // migrasi 0002
  publishedAt: timestamp('published_at', { withTimezone: true }),
  seo: jsonb('seo').$type<{
    title?: string;
    description?: string;
    ogImage?: string;
    noIndex?: boolean;
  }>(),
  order: integer('order').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
}, (t) => [
  index('portfolios_status_idx').on(t.status),
  index('portfolios_slug_idx').on(t.slug),
  index('portfolios_order_idx').on(t.order),
  index('portfolios_deleted_at_idx').on(t.deletedAt),
]);

// Fase 3 — optional; v1 tetap render flat fields
export const portfolioBlocks = pgTable('portfolio_blocks', {
  id: uuid('id').primaryKey().defaultRandom(),
  portfolioId: uuid('portfolio_id').references(() => portfolios.id, { onDelete: 'cascade' }).notNull(),
  type: blockTypeEnum('type').notNull(),
  content: jsonb('content').notNull(),
  order: integer('order').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index('portfolio_blocks_portfolio_id_idx').on(t.portfolioId),
  index('portfolio_blocks_order_idx').on(t.portfolioId, t.order),
]);

export const assets = pgTable('assets', {
  id: uuid('id').primaryKey().defaultRandom(),
  cloudinaryPublicId: varchar('cloudinary_public_id', { length: 255 }).unique().notNull(),
  originalName: varchar('original_name', { length: 255 }),
  mimeType: varchar('mime_type', { length: 100 }),
  width: integer('width'),
  height: integer('height'),
  bytes: integer('bytes'),
  format: varchar('format', { length: 20 }),
  folder: varchar('folder', { length: 100 }).default('portfolio'),
  tags: text('tags').array().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
}, (t) => [
  index('assets_folder_idx').on(t.folder),
  index('assets_created_at_idx').on(t.createdAt),
  index('assets_deleted_at_idx').on(t.deletedAt),
]);
```

### 2.4 Content Tables (Fase 1 + Fase 4)

```typescript
// db/schema/content.ts
import { pgTable, uuid, varchar, text, timestamp, integer, jsonb, index, pgEnum } from 'drizzle-orm/pg-core';
import { ActivityType } from './enums';

const activityTypeEnum = pgEnum('activity_type', ActivityType);

export const profile = pgTable('profile', {
  id: uuid('id').primaryKey().defaultRandom(),
  // Singleton: hanya 1 row, enforce via application logic
  name: varchar('name', { length: 100 }).notNull(),
  nickname: varchar('nickname', { length: 50 }),
  role: varchar('role', { length: 100 }).notNull(),
  tagline: varchar('tagline', { length: 200 }),
  bio: text('bio'),
  stats: jsonb('stats').$type<{ label: string; value: string }[]>().default([]),
  currentFocus: jsonb('current_focus').$type<{ title: string; description: string }>(),
  experience: jsonb('experience').$type<{
    role: string;
    organization: string;
    period: string;
    description?: string;
  }[]>().default([]),
  education: jsonb('education').$type<{
    institution: string;
    degree: string;
    gpa: string;
    highlights: string[];
  }[]>().default([]),
  certifications: jsonb('certifications').$type<{
    name: string;
    issuer: string;
  }[]>().default([]),
  howIBuild: jsonb('how_i_build').$type<{
    summary: string;
    steps: { step: string; detail: string }[];
    why: string;
  }>(),
  seo: jsonb('seo').$type<{ title?: string; description?: string }>(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const skills = pgTable('skills', {
  id: uuid('id').primaryKey().defaultRandom(),
  // Singleton
  categories: jsonb('categories').$type<{
    category: string;
    items: string[];
  }[]>().default([]),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const activities = pgTable('activities', {
  id: uuid('id').primaryKey().defaultRandom(),
  slug: varchar('slug', { length: 180 }).unique().notNull(),
  type: activityTypeEnum('type').notNull(),
  title: varchar('title', { length: 200 }).notNull(),
  organization: varchar('organization', { length: 200 }).notNull(),
  description: text('description'),
  highlights: text('highlights').array().default([]),
  order: integer('order').default(0).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
  deletedAt: timestamp('deleted_at', { withTimezone: true }),
}, (t) => [
  index('activities_type_idx').on(t.type),
  index('activities_order_idx').on(t.order),
]);

// Fase 4 — page builder untuk / dan /about
export const pages = pgTable('pages', {
  id: uuid('id').primaryKey().defaultRandom(),
  path: varchar('path', { length: 180 }).unique().notNull(), // '/', '/about'
  title: varchar('title', { length: 200 }).notNull(),
  blocks: jsonb('blocks').$type<{
    type: BlockType;
    content: Record<string, unknown>;
    order: number;
  }[]>().default([]),
  status: varchar('status', { length: 20 }).default('draft').notNull(),
  seo: jsonb('seo').$type<{ title?: string; description?: string; ogImage?: string }>(),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
}, (t) => [
  index('pages_path_idx').on(t.path),
]);
```

### 2.5 Zod Schemas (Validation Layer)

```typescript
// src/lib/validation/portfolio.ts
import { z } from 'zod';

export const portfolioBlockSchemas = {
  hero: z.object({
    headline: z.string().min(1).max(200),
    subheadline: z.string().max(300).optional(),
    ctaText: z.string().max(50).optional(),
    ctaLink: z.string().url().optional(),
    backgroundAssetId: z.string().uuid().optional(),
    alignment: z.enum(['left', 'center', 'right']).default('left'),
  }),
  gallery: z.object({
    layout: z.enum(['grid', 'masonry', 'carousel']).default('grid'),
    columns: z.number().min(1).max(4).default(3),
    images: z.array(z.object({
      assetId: z.string().uuid(),
      caption: z.string().max(200).optional(),
      alt: z.string().max(200).optional(),
    })).min(1),
  }),
  text: z.object({
    content: z.string().min(1),
    size: z.enum(['sm', 'base', 'lg', 'xl']).default('base'),
    alignment: z.enum(['left', 'center', 'right']).default('left'),
  }),
  video: z.object({
    provider: z.enum(['youtube', 'vimeo', 'cloudinary', 'direct']),
    videoId: z.string().min(1),
    title: z.string().max(200).optional(),
    caption: z.string().max(300).optional(),
    autoplay: z.boolean().default(false),
    loop: z.boolean().default(false),
  }),
  embed: z.object({
    url: z.string().url(),
    title: z.string().max(200).optional(),
    description: z.string().max(300).optional(),
    width: z.number().min(200).max(1200).default(800),
    height: z.number().min(150).max(800).default(450),
  }),
  tech_stack: z.object({
    title: z.string().max(100).default('Tech Stack'),
    categories: z.array(z.object({
      name: z.string().max(50),
      items: z.array(z.string().max(30)),
    })).min(1),
  }),
  links: z.object({
    items: z.array(z.object({
      label: z.string().max(50),
      url: z.string().url(),
      icon: z.string().max(50),
      variant: z.enum(['primary', 'secondary', 'outline']).default('outline'),
    })).min(1),
  }),
  divider: z.object({
    label: z.string().max(50).optional(),
    style: z.enum(['solid', 'dashed', 'dotted', 'gradient']).default('solid'),
  }),
} as const;

export const portfolioBlockUnion = z.discriminatedUnion('type', [
  z.object({ type: z.literal('hero'), content: portfolioBlockSchemas.hero }),
  z.object({ type: z.literal('gallery'), content: portfolioBlockSchemas.gallery }),
  z.object({ type: z.literal('text'), content: portfolioBlockSchemas.text }),
  z.object({ type: z.literal('video'), content: portfolioBlockSchemas.video }),
  z.object({ type: z.literal('embed'), content: portfolioBlockSchemas.embed }),
  z.object({ type: z.literal('tech_stack'), content: portfolioBlockSchemas.tech_stack }),
  z.object({ type: z.literal('links'), content: portfolioBlockSchemas.links }),
  z.object({ type: z.literal('divider'), content: portfolioBlockSchemas.divider }),
]);

export type PortfolioBlock = z.infer<typeof portfolioBlockUnion>;

// v1 — flat fields (Fase 1)
export const portfolioCreateSchema = z.object({
  title: z.string().min(1).max(200),
  slug: z.string().min(1).max(180).regex(/^[a-z0-9-]+$/),
  role: z.string().min(1).max(100),
  description: z.string().min(1).max(500),
  longDescription: z.string().max(5000).optional(),
  coverImageId: z.string().uuid().optional(),
  gallery: z.array(z.object({
    assetId: z.string().uuid(),
    caption: z.string().max(200).optional(),
    alt: z.string().max(200).optional(),
  })).default([]),
  techStack: z.array(z.string().max(30)).min(1).default([]),
  highlights: z.array(z.string().max(200)).default([]),
  links: z.array(z.object({
    label: z.string().max(50),
    url: z.string().url(),
    icon: z.string().max(50),
  })).default([]),
  isTopProject: z.boolean().default(false),
  status: z.enum(['draft', 'published', 'archived']).default('draft'),
  category: z.enum(PortfolioCategory).default('exploration'),
  order: z.number().int().default(0),
  seo: z.object({
    title: z.string().max(60).optional(),
    description: z.string().max(160).optional(),
    ogImage: z.string().url().optional(),
    noIndex: z.boolean().default(false),
  }).optional(),
  // Fase 3 — optional
  blocks: z.array(portfolioBlockUnion).optional(),
});

export type PortfolioCreateInput = z.infer<typeof portfolioCreateSchema>;
```

---

## 3. API Routes (Astro Endpoints)

### 3.1 Auth Routes

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | `/admin/login` | Login form | Public |
| POST | `/api/auth/*` | Better Auth handler (sign-in, sign-out, session) | Public / Required |
| GET | `/admin/me` | Current user info | Required |

### 3.2 Portfolio Admin Routes

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | `/admin/api/portfolio` | List (`?status=`, urut `order`; maks 100). `?lite=1` → hanya `{id,title,slug,role,status}` (palet Ctrl+K) | Required |
| POST | `/admin/api/portfolio` | Create new draft | Required |
| GET | `/admin/api/portfolio/[id]` | Get single (with flat fields + optional blocks) | Required |
| PATCH | `/admin/api/portfolio/[id]` | Update draft | Required |
| POST | `/admin/api/portfolio/[id]/duplicate` | Clone to new draft | Required |
| POST | `/admin/api/portfolio/[id]/publish` | Promote draft → published | Required |
| POST | `/admin/api/portfolio/[id]/archive` | Published → archived | Required |
| DELETE | `/admin/api/portfolio/[id]` | Soft delete (`deletedAt`, semua status) → 204 | Required |
| POST | `/admin/api/portfolio/[id]/restore` | Batalkan hapus: kosongkan `deletedAt` hanya bila baris memang terhapus; selain itu 404. → baris project | Required |
| POST | `/admin/api/portfolio/reorder` | Body `{ ids: uuid[] }`: `order` = index. Kirim **seluruh** daftar | Required |

**Form edit/new → PATCH/POST (media), island `MediaPicker` (2026-12-06):**
- State awal picker = data tersimpan (`initialGallery`, `initialCoverId`) + metadata gambar yang dipakai (`getAssetsByIds`, termasuk yang sudah di-soft-delete, ditandai `deleted: true`). Pustaka penuh **tidak** dimuat di halaman; dialog mengambilnya berhalaman dari `GET /admin/api/assets`.
- Picker merender dua `<input type="hidden">` (`coverImageId`, `gallery` sebagai JSON) yang **`disabled` sampai pengguna mengubah** cover/galeri. Skrip form memakai `FormData.has()`: tidak ada = field tidak dikirim, PATCH membiarkan kolomnya.
- `gallery` yang dikirim membawa urutan akhir + `caption`/`alt` (dipangkas, kosong dihilangkan). `coverImageId: ''` = hapus cover (`null`).
- Setiap perubahan memancarkan event `media:change` (bubbling) → `guardUnsaved` menandai "Belum disimpan".

**Island Fase 2 (2026-12-06), kontrak sama dengan picker:**
- `LinksEditor` (input hidden `links`, JSON `[{label,url,icon}]`) dan `TagInput` (`techStack`, JSON array) juga **`disabled` sampai diubah**; skrip form memakai `FormData.has()`, jadi simpan tanpa menyentuhnya tidak mengirim `links`/`techStack`. `NarrativeEditor` memakai `<textarea name="longDescription">` biasa. Island memancarkan `field:change` (`notifyFieldChange`) karena perubahan lewat tombol/seret tidak memicu `input`.
- Pembungkus tiap isian memakai `data-field="<nama field API>"` (boleh beberapa nama, mis. `gallery coverImageId`); `showFieldErrors` menambahkan `<p data-field-error role="alert">` di akhirnya dan hanya mencabut atribut yang ia pasang sendiri (`data-field-invalid`), bukan `aria-invalid` milik island.
- Payload edit **tidak pernah** mengirim `order`; `slug` hanya dikirim bila sudah dibuka kuncinya. `POST /admin/api/portfolio` tanpa `order` → `nextPortfolioOrder()` (max + 1).
- Respons error `POST/PATCH /admin/api/portfolio`: `{ error: string, issues?: {path,message}[], fields?: Record<field,string> }`, dibuat `src/lib/validation/errors.ts` (`toApiFailure`). `ZodError` → 400; pelanggaran unik slug (Postgres `23505`, dicek di `err` dan `err.cause`) → 409 di `fields.slug`; body bukan JSON → 400.
- `links[].label` kini `min(1)` (baris setengah terisi ditolak server, bukan diam-diam dibuang).

**Fase 3 (2026-12-06):**
- Daftar project (`src/scripts/portfolio-list.ts`): hapus → `DELETE`, baris dibuang dari DOM, toast bertombol "Urungkan" → `POST .../restore` lalu reload. ▲▼ ponsel dan seret desktop sama-sama berujung di `POST /admin/api/portfolio/reorder` (debounce 600 ms untuk ▲▼, diserialkan, `keepalive` saat `pagehide`).
- Dashboard: `getAttentionReport()` (2 query: project + id asset) → `buildAttention()` di `src/lib/attention.ts` (murni). Hasil: `{ projects[{id,title,status,issues[]}], warnCount, drafts, unusedAssets }`.
- `window.toast(pesan, tipe, { action?: { label, onClick }, duration? })` di `AdminLayout`.

### 3.3 Asset Routes

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | `/admin/api/assets?q=&filter=unused&limit=&offset=` | Pustaka berhalaman → `{ items: MediaAsset[], total }` (limit 1–96, default 48; `usedIn` = project pemakai) | Required |
| POST | `/admin/api/assets` | Simpan hasil upload Cloudinary (divalidasi Zod `assetCreateSchema`, mengembalikan `MediaAsset`) | Required |
| POST | `/admin/api/assets/sign-upload` | Generate Cloudinary signed upload params | Required |
| DELETE | `/admin/api/assets/[id]` | Tidak dipakai: **hapus permanen** (soft delete DB, lalu `destroyImage` Cloudinary best-effort). Dipakai project → **409** `{ error, usedIn }` kecuali `?force=1` (hanya soft delete, file Cloudinary dibiarkan). Sukses: `200 { deleted, purged, purgeError? }`. | Required |
| POST | `/admin/api/assets/bulk-delete` | Body `{ ids: uuid[] }` (maks 100). Hapus permanen yang tidak dipakai; yang dipakai dilewati. → `{ deleted, purged, skipped[{id,usedIn}], missing[], failed[{id,error}] }` | Required |

### 3.4 Preview Route

| Method | Path | Description | Auth |
|---|---|---|---|
| GET | `/preview/portfolio/[slug]` | Render project (draft/published/archived, belum dihapus) memakai `ProjectDetail` + `ProjectLightbox` yang sama dengan `/projects/[id]`; data dari `getProjectForPreview` (`toProject` yang sama). **Wajib login** (guard middleware). | Required |

---

## 4. Frontend Architecture

### 4.1 Astro Configuration

```javascript
// astro.config.mjs
import { defineConfig, envField } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import tailwindcss from '@tailwindcss/vite';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://portofx.ridwanafazn.dev',
  base: '/',
  // Astro 7: 'hybrid' sudah dihapus. Default 'static' + prerender=false per route.
  output: 'static',
  adapter: cloudflare({
    // v14: tidak ada opsi 'platform' lagi; Cloudflare Pages tidak didukung.
    imageService: 'passthrough', // Cloudinary yang menangani gambar
  }),
  vite: {
    plugins: [tailwindcss()],
    ssr: {
      external: ['@neondatabase/serverless'], // native module; argon2 TIDAK dipakai
    },
  },
  integrations: [react(), sitemap()],
  env: {
    schema: {
      DATABASE_URL: envField.string({ context: 'server', access: 'secret' }),
      DATABASE_URL_UNPOOLED: envField.string({ context: 'server', access: 'secret' }),
      BETTER_AUTH_SECRET: envField.string({ context: 'server', access: 'secret' }),
      BETTER_AUTH_URL: envField.string({ context: 'server', access: 'public' }),
      CLOUDINARY_API_KEY: envField.string({ context: 'server', access: 'secret' }),
      CLOUDINARY_API_SECRET: envField.string({ context: 'server', access: 'secret' }),
      CLOUDINARY_CLOUD_NAME: envField.string({ context: 'server', access: 'public' }),
      CLOUDINARY_UPLOAD_PRESET: envField.string({ context: 'server', access: 'public' }),
      PUBLIC_SITE_URL: envField.string({ context: 'client', access: 'public' }),
      PUBLIC_CLOUDINARY_CLOUD_NAME: envField.string({ context: 'client', access: 'public' }),
      PUBLIC_CLOUDINARY_UPLOAD_PRESET: envField.string({ context: 'client', access: 'public' }),
    },
  },
  compressHTML: true,
  prefetch: true,
});
```

### 4.2 Middleware (Auth Guard)

```typescript
// src/middleware.ts
import { defineMiddleware } from 'astro:middleware';
import { auth } from './lib/auth';

export const onRequest = defineMiddleware(async (context, next) => {
  const { request, locals, redirect } = context;
  const path = new URL(request.url).pathname;

  // Public paths
  const publicPaths = ['/admin/login', '/api/auth'];
  const isPublic = publicPaths.some(p => path.startsWith(p));

  // Better Auth session
  const session = await auth.api.getSession({ headers: request.headers });
  if (session) {
    locals.user = session.user;
    locals.session = session.session;
  }

  // Protect admin routes
  if (path.startsWith('/admin') && !isPublic && !locals.user) {
    return redirect(`/admin/login?redirect=${encodeURIComponent(path)}`);
  }

  // Redirect logged-in users from login page
  if (path === '/admin/login' && locals.user) {
    return redirect('/admin');
  }

  return next();
});
```

### 4.3 Island — aktual

Tidak ada React. Island memakai **Preact** (`@astrojs/preact`, `compat: true`): `ProjectTrail.tsx` dan `SfxSpark.tsx` (publik, desktop-only) serta, sejak 2026-12-06, **`admin/MediaPicker.tsx` + `admin/MediaLibrary.tsx`**, **`admin/LinksEditor.tsx`**, **`admin/TagInput.tsx`**, **`admin/NarrativeEditor.tsx`** (admin saja, `client:load`). Helper client-safe: `src/lib/media.ts` (URL thumbnail, upload, `readApiError`/`parseApiError`), `src/lib/media-types.ts`, `src/lib/narrative.ts` (`parseNarrative`, `insertHeading`; dipakai situs, preview, dan editor), `src/scripts/admin-form.ts` (guard simpan, `readApiFailure`, `showFieldErrors`, `notifyFieldChange`). Server-only: `src/lib/validation/errors.ts`, `src/lib/cloudinary-sign.ts` (tanda tangan murni), `src/lib/asset-purge.ts`.
`@astrojs/react` sudah **dilepas** dari `astro.config.mjs` dan dependencies.

```
src/components/            # Astro components
  ├── ProjectLedger.astro  # daftar proyek berindeks + thumbnail
  ├── ProjectTrail.tsx     # island Preact: image trail desktop-only
  ├── SfxSpark.tsx         # island Preact: ClickSpark tombol SFX
  ├── Icon.astro           # inline SVG (tanpa icon font)
  ├── Navbar.astro / Footer.astro / FloatingNav.astro
  ├── HeroGlobe.astro      # three.js, dynamic import (≥1024px)
  ├── PageHeader.astro / SectionHeader.astro / Tag.astro / HowIBuild.astro / Badge.astro
  ├── ProjectDetail.astro / ProjectLightbox.astro   # isi halaman project (publik + preview); lightbox di slot overlay
  └── admin/{MediaPicker,MediaLibrary,LinksEditor,TagInput,NarrativeEditor}.tsx   # island Preact admin
```

Struktur React di bawah ini **rencana lama, dibatalkan**:

```
src/components/ui/          # ❌ tidak ada
  ├── PortfolioTable.tsx    # ❌ tidak ada (tabel = Astro + endpoint CRUD)
  ├── PortfolioForm.tsx     # ❌ tidak ada (form = HTML + fetch JSON)
  ├── BlockEditor.tsx       # ❌ belum (Fase 3)
  ├── AssetPicker.tsx       # ❌ diganti admin/MediaPicker.tsx (Preact)
  └── CloudinaryUpload.tsx  # ❌ tidak ada (upload = src/lib/media.ts)
```

### 4.4 Hydration Strategy — aktual

| Bagian | Strategi | Keterangan |
|---|---|---|
| Public pages | Tanpa framework, tanpa island | `<script>` Astro inline untuk reveal, menu mobile, slider galeri, lightbox, dan globe (dynamic import). Tanpa ClientRouter. |
| Admin | HTML + `fetch` JSON ke `/admin/api/*`; island Preact untuk Media Picker, Links, Tech stack, Narasi | `<MediaPicker client:load />`, `<LinksEditor client:load />`, `<TagInput client:load />`, `<NarrativeEditor client:load />` di edit/new project |
| Hydration directive | `client:load` (admin picker), `client:media` (island publik desktop) | Preact runtime tidak dimuat di halaman publik mobile |

---

## 5. Cloudinary Integration

### 5.1 Signed Upload (Server-side Signature)

```typescript
// src/lib/cloudinary.ts
import { v2 as cloudinary } from 'cloudinary';
import { env } from 'astro:env/server';

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
});

export async function getSignedUploadParams(folder = 'portfolio') {
  const timestamp = Math.floor(Date.now() / 1000);
  const params = {
    timestamp,
    folder,
    upload_preset: env.CLOUDINARY_UPLOAD_PRESET,
  };
  const signature = cloudinary.utils.api_sign_request(params, env.CLOUDINARY_API_SECRET);
  return { ...params, signature, api_key: env.CLOUDINARY_API_KEY };
}

export function getTransformUrl(publicId: string, options: {
  width?: number; height?: number; quality?: 'auto' | number;
  format?: 'auto' | 'webp' | 'avif'; crop?: 'fill' | 'scale' | 'thumb';
}) {
  return cloudinary.url(publicId, {
    transformation: [
      { width: options.width, height: options.height, crop: options.crop || 'scale' },
      { quality: options.quality || 'auto', fetch_format: options.format || 'auto' },
    ],
    secure: true,
  });
}

export async function deleteAsset(publicId: string) {
  return cloudinary.uploader.destroy(publicId);
}
```

### 5.2 Upload Preset Configuration (Cloudinary Dashboard)

```
Name: portfolio_admin_signed
Signing Mode: Signed
Folder: portfolio (dynamic via param)
Allowed Formats: jpg, png, webp, avif, pdf, mp4, mov
Max File Size: 20MB
Transformation on Upload:
  - quality: auto
  - fetch_format: auto
  - width: 1920 (max)
  - height: 1080 (max)
  - crop: limit
Eager Transformations:
  - thumbnail: w_400,h_300,c_fill,q_auto,f_auto
  - medium: w_800,q_auto,f_auto
  - large: w_1600,q_auto,f_auto
```

---

## 6. Deployment & CI/CD

### 6.1 Wrangler Configuration (`wrangler.jsonc`)

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "portofx-v2",
  "main": "@astrojs/cloudflare/entrypoints/server",
  "compatibility_date": "2026-05-01",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": "./dist",
    "binding": "ASSETS"
  },
  "observability": { "enabled": true },
  "vars": {
    "NODE_ENV": "production",
    "BETTER_AUTH_URL": "https://portofx.ridwanafazn.dev",
    "AUTH_COOKIE_NAME": "auth_session",
    "AUTH_COOKIE_DOMAIN": "portofx.ridwanafazn.dev",
    "AUTH_COOKIE_SECURE": "true",
    "AUTH_TRUSTED_ORIGINS": "https://portofx.ridwanafazn.dev",
    "CLOUDINARY_CLOUD_NAME": "your-cloud",
    "CLOUDINARY_UPLOAD_PRESET": "portfolio_admin_signed",
    "CLOUDINARY_FOLDER": "portfolio"
  },
  "env": {
    "preview": {
      "vars": {
        "NODE_ENV": "preview",
        "BETTER_AUTH_URL": "https://preview.portofx.ridwanafazn.dev"
      }
    }
  }
}
```

> **Secrets** (jangan di `vars`):
> ```bash
> wrangler secret put DATABASE_URL
> wrangler secret put DATABASE_URL_UNPOOLED
> wrangler secret put BETTER_AUTH_SECRET
> wrangler secret put AUTH_SECRET
> wrangler secret put CSRF_SECRET
> wrangler secret put ADMIN_PASSWORD_HASH
> wrangler secret put CLOUDINARY_API_KEY
> wrangler secret put CLOUDINARY_API_SECRET
> wrangler secret put TURNSTILE_SECRET_KEY
> wrangler secret put RESEND_API_KEY
> wrangler secret put SENTRY_DSN
> ```

### 6.2 GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml
name: CI/CD

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '22.12.0'
  PNPM_VERSION: '12.14.0'

jobs:
  lint-typecheck:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with: { version: ${{ env.PNPM_VERSION }} }
      - uses: actions/setup-node@v4
        with: { node-version: ${{ env.NODE_VERSION }}, cache: 'pnpm' }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck

  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with: { version: ${{ env.PNPM_VERSION }} }
      - uses: actions/setup-node@v4
        with: { node-version: ${{ env.NODE_VERSION }}, cache: 'pnpm' }
      - run: pnpm install --frozen-lockfile
      - run: pnpm test --run

  db-migrate-check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with: { version: ${{ env.PNPM_VERSION }} }
      - uses: actions/setup-node@v4
        with: { node-version: ${{ env.NODE_VERSION }}, cache: 'pnpm' }
      - run: pnpm install --frozen-lockfile
      - run: pnpm db:generate
      - run: pnpm db:migrate --dry-run
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL_UNPOOLED }}

  build:
    needs: [lint-typecheck, test, db-migrate-check]
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v3
        with: { version: ${{ env.PNPM_VERSION }} }
      - uses: actions/setup-node@v4
        with: { node-version: ${{ env.NODE_VERSION }}, cache: 'pnpm' }
      - run: pnpm install --frozen-lockfile
      - run: pnpm build
        env:
          DATABASE_URL: ${{ secrets.DATABASE_URL }}
          PUBLIC_SITE_URL: ${{ vars.PUBLIC_SITE_URL }}
          PUBLIC_CLOUDINARY_CLOUD_NAME: ${{ vars.PUBLIC_CLOUDINARY_CLOUD_NAME }}
          PUBLIC_CLOUDINARY_UPLOAD_PRESET: ${{ vars.PUBLIC_CLOUDINARY_UPLOAD_PRESET }}
      - uses: actions/upload-artifact@v4
        with:
          name: dist
          path: dist/
          retention-days: 1

  deploy-preview:
    needs: build
    if: github.event_name == 'pull_request'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: { name: dist, path: dist/ }
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: deploy --env preview

  deploy-production:
    needs: build
    if: github.ref == 'refs/heads/main' && github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/download-artifact@v4
        with: { name: dist, path: dist/ }
      - uses: cloudflare/wrangler-action@v3
        with:
          apiToken: ${{ secrets.CLOUDFLARE_API_TOKEN }}
          accountId: ${{ secrets.CLOUDFLARE_ACCOUNT_ID }}
          command: deploy
```

---

## 7. Security Checklist

| Area | Status aktual |
|---|---|
| **Authentication** | ✅ Better Auth 1.7.20 + scrypt (`@noble/hashes`), cookie default Better Auth |
| **Authorization** | ⚠️ Middleware guard `/admin/*` + `/preview/*`; **tidak ada RBAC** (hanya 1 user admin) |
| **Rate Limiting** | ✅ Workers Rate Limiting `LOGIN_RATE_LIMIT` (10/60 dtk per IP) untuk sign-in & sign-up + rate limit internal Better Auth memakai `cf-connecting-ip` |
| **CSRF** | ✅ Better Auth built-in + trusted origins (`AUTH_TRUSTED_ORIGINS`) |
| **XSS** | ✅ Astro auto-escape; CSP membatasi script ke same-origin (+ inline Astro), walau `script-src` masih `'unsafe-inline'` |
| **SQL Injection** | ✅ Drizzle parameterized queries |
| **Secrets** | ✅ `wrangler secret put`; `.env.local` (bukan `.dev.vars`) untuk local |
| **CSP** | ✅ `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri/form-action 'self'`, `img-src` Cloudinary, `connect-src` Cloudinary + `cloudflareinsights.com`, script analytics CF diizinkan |
| **HTTPS / HSTS** | ✅ Cloudflare HTTPS + `Strict-Transport-Security: max-age=15552000` (tanpa `includeSubDomains`/`preload`) |
| **Security headers** | ✅ `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options: DENY` |
| **Admin cache** | ✅ `Cache-Control: no-store` + `Pragma: no-cache` untuk `/admin`, `/preview`, `/api` |
| **Dependencies** | ⚠️ `pnpm audit` manual; Dependabot belum diaktifkan |
| **Noindex** | ✅ `/preview/*`, `/admin/*`, 404, 500; canonical hanya halaman indexable |

---

## 8. Monitoring & Observability

| Tool | Purpose | Integration |
|---|---|---|
| **Sentry** | Error tracking (client + server) | `@sentry/astro`, `@sentry/cloudflare` |
| **Logtail** | Structured logs (Workers) | `@cloudflare/workers-logtail` |
| **Neon Insights** | Query performance, connections | Built-in dashboard |
| **Cloudflare Analytics** | Requests, bandwidth, errors | Dashboard |
| **Lighthouse CI** | Performance regression | GitHub Action `treosh/lighthouse-ci-action` |

---

## 9. Migration Strategy (Sanity → Neon)

### 9.1 Fase 1: Flat fields (v1)

Migrasi **flat** dulu: `title`, `role`, `description`, `longDescription`, `techStack`, `highlights`, `links`, `isTopProject`, `status`, `order`, `coverImage`, `gallery`. `portfolio_blocks` dan `pages` **tidak** diisi di Fase 1; baru di Fase 3/4.

### 9.2 One-Time Migration Script

```typescript
// scripts/migrate-sanity-to-neon.ts
import { createClient } from '@sanity/client';
import { neon } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import { portfolios, assets, profile, skills, activities } from '../db/schema';
import { eq } from 'drizzle-orm';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.migration' });

const sanity = createClient({
  projectId: process.env.PUBLIC_SANITY_PROJECT_ID!,
  dataset: process.env.PUBLIC_SANITY_DATASET!,
  apiVersion: '2025-01-01',
  token: process.env.SANITY_API_TOKEN!,
  useCdn: false,
});

const sql = neon(process.env.DATABASE_URL_UNPOOLED!);
const db = drizzle(sql);

async function migrate() {
  console.log('🚀 Starting Sanity → Neon migration...');

  // 1. Projects (flat)
  const projects = await sanity.fetch(`*[_type == "project"] | order(order asc) {
    _id, id, title, role, description, longDescription, techStack, highlights,
    isTopProject, status, order, links[] { label, url, icon }, coverImage
  }`);

  for (const p of projects) {
    const slug = p.id?.current || p._id.replace('project-', '');
    await db.insert(portfolios).values({
      slug,
      title: p.title,
      role: p.role,
      description: p.description,
      longDescription: p.longDescription,
      techStack: p.techStack || [],
      highlights: p.highlights || [],
      links: p.links || [],
      isTopProject: p.isTopProject || false,
      status: p.status === 'Live' ? 'published' : 'draft',
      order: p.order || 0,
      seo: { title: p.title, description: p.description },
      createdAt: new Date(p._createdAt),
      updatedAt: new Date(p._updatedAt),
    }).onConflictDoNothing({ target: portfolios.slug });

    // Cover image → assets (jika ada)
    if (p.coverImage?.asset?._ref) {
      // Fetch asset detail dari Sanity, insert ke assets table, lalu update cover_image_id
    }
  }

  // 2. Profile (singleton)
  const profileData = await sanity.fetch(`*[_type == "profile" && _id == "singleton-profile"][0]`);
  if (profileData) {
    await db.insert(profile).values({
      name: profileData.name,
      nickname: profileData.nickname,
      role: profileData.role,
      tagline: profileData.tagline,
      bio: profileData.bio,
      stats: profileData.stats || [],
      currentFocus: profileData.currentFocus,
      experience: profileData.experience || [],
      education: profileData.education || [],
      certifications: profileData.certifications || [],
      howIBuild: profileData.howIBuild,
    }).onConflictDoNothing();
  }

  // 3. Skills (singleton)
  const skillsData = await sanity.fetch(`*[_type == "skills" && _id == "singleton-skills"][0]`);
  if (skillsData) {
    await db.insert(skills).values({
      categories: skillsData.categories || [],
    }).onConflictDoNothing();
  }

  // 4. Activities
  const activitiesData = await sanity.fetch(`*[_type == "activity"] | order(_createdAt asc)`);
  for (const a of activitiesData) {
    await db.insert(activities).values({
      slug: a.id?.current || a._id,
      type: a.type,
      title: a.title,
      organization: a.organization,
      description: a.description,
      highlights: a.highlights || [],
      order: a.order || 0,
    }).onConflictDoNothing({ target: activities.slug });
  }

  console.log('✅ Migration complete!');
}

migrate().catch(console.error);
```

### 9.3 Fase 3: Blocks (opsional)

Setelah admin CRUD flat berjalan, tambahkan `portfolio_blocks` dan ubah halaman detail publik untuk render blocks. Data lama tetap valid; `longDescription`/`highlights`/`techStack`/`links` bisa dipetakan ke blocks.

---

## 10. Rollback Plan

| Scenario | Rollback Action |
|---|---|
| **Build fails di CI** | Revert commit; `main` tetap deploy production lama (GitHub Pages) |
| **Workers error 500** | `wrangler rollback` ke deployment sebelumnya (< 30 detik) |
| **Neon migration corrupt** | Neon Branch PITR (Point-in-Time Recovery) ke sebelum migrasi |
| **Auth broken** | Disable middleware sementara via feature flag env var |
| **Cloudinary upload fail** | Fallback ke local `public/assets` + static serve (dev only) |

---

> **Next**: Lihat `/docs/ERD.md` untuk diagram ER visual, `/docs/TASKS.md` untuk checklist actionable per fase, `/docs/DESIGN.md` untuk keputusan UI/UX, `/docs/ENV.md` untuk environment variables.
