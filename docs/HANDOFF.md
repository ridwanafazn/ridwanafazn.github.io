# HANDOFF — Current State Snapshot
> **Terakhir diperbarui:** 2027-01-02
> **Tujuan:** agar sesi/agent baru bisa lanjut tanpa menggali ulang.
> **Jangan taruh secret di file ini.** Semua kredensial ada di `.env.local` (gitignored) / Cloudflare secrets.

---

## 1. Ringkasan 1 paragraf

Portfolio pribadi (`portofx-v2`) sudah **migrasi total dari Sanity ke Neon Postgres + Cloudinary**, punya **admin panel custom** (CRUD project + upload asset), **public pages SSR dengan edge cache 60 detik**, dan **live di Cloudflare Workers pada `https://ridwanafazn.my.id`** (`www` → 301 apex; GitHub Pages sudah dilepas). Per 2026-12-30 (query baca-saja): **20 project**: 15 `published` (Professional 4 · Client 3 · Exploration 6 · College 2; semua punya cover) dan 5 `archived` (`gaspol-steam` tanpa cover, `nourishify`, `bakerman`, `orchestrix`, `zenithxzn`), 185 asset aktif.

**Tampilan publik sekarang = desain "Hitam" (LIVE 2026-12-29)**, lihat bagian "Desain ulang halaman publik" di bawah dan `docs/DESIGN.md` §0.0. Paragraf UI Refresh dan Revisi konten berikut ini adalah riwayat.

**About dinaikkan, LIVE `8d8325a0` (2027-01-02):** `/about` dinaikkan (judul masuk kolom kiri, foto sejajar judul) dan kartu foto berlatar abstrak diagonal; berkas `src/pages/about.astro`, `src/components/PortraitCard.astro`.

**UI Refresh M1–M5 (2026-11-26/27) — LIVE:** foundation, `/about` “The Record”, ledger + ImageTrail, ClickSpark + GitHub heatmap. QA 390/768/1440 lolos (0 overflow/error/broken image), print & reduced-motion lolos, 404/admin/sitemap benar. Lighthouse a11y/BP/SEO **100** di `/`, `/about`, `/projects`, `/projects/[id]`; performance **0.99**, **LCP 2.2 s**, CLS 0, TBT 0, total **228 KiB**. Hero portrait responsif 720/900, app shot `srcset` + low priority, Rengoku lazy + mask desktop-only. **Deploy production 2026-11-27, version `d3f644ef-bda9-4195-8ba3-574ede1a7fd2`.**

**Revisi konten 2026-11-27 (LIVE):** homepage spec strip → **Based in / Bandung, Indonesia** (meta `/about` tetap **Aktif Sejak**); Fokus → **FE · BE · AI · Mobile**; Language hanya **JavaScript, TypeScript, Golang, Python, Java, Rust**; Backend hanya **Express.js, NestJS, Go Gin, FastAPI, Actix Web, Laravel**; count “0X ENTRI” di `/about` dihapus; H1 kembali **The Engineer Behind the Code**; **Acak proyek dihapus**. Polish lanjutan: value spec strip disamakan **13px mobile / 15px desktop** seperti email; label **“5 KATEGORI”** dihapus; summary **“539 kontribusi…”** dan legend **“Sedikit/Banyak”** GitHub dihapus.

---

## 2. Status deploy & URL

| Item | Nilai |
|---|---|
| **Live (canonical)** | https://ridwanafazn.my.id |
| **Fallback** | https://portofx-v2.ridwanafzn.workers.dev |
| **Worker name** | `portofx-v2` |
| **Versi produksi** | `8d8325a0-b5b3-4872-86d7-544e9a3a1b15` (2027-01-02, About dinaikkan + latar abstrak foto; commit `9789f2c` + kode SEO lokal; rollback `62c64844-6c3e-444b-bccf-9ce001251be8`); sebelumnya `62c64844-6c3e-444b-bccf-9ce001251be8` (2026-12-30, hero ponsel cukup "Ridwan"; commit `77dab74` + kode SEO lokal; rollback `6365f1ed-79a3-4c56-bda1-2e0115b63787`); sebelumnya `6365f1ed-79a3-4c56-bda1-2e0115b63787` (2026-12-30, hero ponsel hanya nama dan peran; commit `1e7c608` + kode SEO lokal; rollback `4ea1212f-443a-4ec9-8cc3-6d2f0fab4259`); sebelumnya `4ea1212f-443a-4ec9-8cc3-6d2f0fab4259` (2026-12-30, halaman proyek seimbang; commit `e6b3824` + kode SEO lokal; rollback `c8a04007-df85-4d32-8401-e2928c788ee3`); sebelumnya `c8a04007-df85-4d32-8401-e2928c788ee3` (2026-12-29, desain publik "Hitam"; commit `4882b81` + kode SEO lokal; rollback `5ecfb93f-584f-4526-8c8f-97acdabba8b1`); sebelumnya `5ecfb93f-584f-4526-8c8f-97acdabba8b1` (2026-12-27, bingkai dilepas, garis hanya di deskripsi `/projects`; rollback `f44db898-a0e7-4d77-bcd9-0e04a072bc4d`); sebelumnya `70547212-6706-4ed1-a584-258fb5e71566` (2026-12-27, bingkai halaman publik; rollback `f44db898-a0e7-4d77-bcd9-0e04a072bc4d`); sebelumnya `f44db898-a0e7-4d77-bcd9-0e04a072bc4d` (2026-12-27, SEO per proyek; rollback `9f452723-f349-440c-b29e-d93a8573c19b`); sebelumnya `9f452723-f349-440c-b29e-d93a8573c19b` (2026-12-25, halaman proyek susunan A; rollback `ae3c5753-2cf1-4e82-9465-3d9efd4bb104`); sebelumnya `ae3c5753-2cf1-4e82-9465-3d9efd4bb104` (2026-12-25, header proyek ditata ulang; commit `c1a4fb0`; rollback `4ba4f08b-7a9b-4e14-919d-0c202dcc5ab9`); sebelumnya `4ba4f08b-7a9b-4e14-919d-0c202dcc5ab9` (2026-12-25, judul di bawah banner diperkecil; commit `cd20347`; rollback `8ef53c91-3f25-46e3-8417-d70804a55901`); sebelumnya `8ef53c91-3f25-46e3-8417-d70804a55901` (2026-12-25, banner didahulukan di bagian proyek; commit `f6159b1`; rollback `5e62d8ca-1123-4be3-9b81-7d80d19611bb`); sebelumnya `5e62d8ca-1123-4be3-9b81-7d80d19611bb` (2026-12-12, scrollbar ramping; commit `1fb84a5`; rollback `2142aae3-d2fe-4895-b484-449e95de6a87`); sebelumnya `2142aae3-d2fe-4895-b484-449e95de6a87` (2026-12-12, kategori College + pagination + baris filter; commit `150e792`; rollback `2cf85877-2c2c-44f6-9e70-67548dd99bb6`); sebelumnya `2cf85877-2c2c-44f6-9e70-67548dd99bb6` (2026-12-12, kategori project + tab di `/projects`; commit `e910936`; rollback `52d5283b-1823-4bdf-ac88-4b276f9e3ec9`); sebelumnya `52d5283b-1823-4bdf-ac88-4b276f9e3ec9` (2026-12-11, tombol melayang Saweria dihapus, tautan footer tetap; commit `b1bafe0`; rollback `8400b41b-c131-496f-aa54-f810f559c729`); sebelumnya `8400b41b-c131-496f-aa54-f810f559c729` (2026-12-11, tautan + tombol melayang “Traktir kopi” Saweria, footer ponsel 1-2-2; commit `5d84ef2`; rollback `8ea6f1bb-3798-49c8-992a-db363484c604`, hero Sorot); sebelumnya `0d72a706-fc54-4deb-b103-211a3d032d42` (2026-12-06, Admin UX Fase 1–3; rollback `8dd55c4c-f144-41dd-94a5-985114430203`); sebelumnya `8dd55c4c-f144-41dd-94a5-985114430203` (2026-12-06, sinkron konten CV + footer berkotak + footer ponsel kompak; rollback `b948a029-c799-424e-b873-12d610285afb`, lalu `429e22ba-c539-41ac-a087-32688c04575f`, branch `feat/landing-motion`; versi sebelumnya untuk rollback: `15338db6-e0dc-47f5-af84-0e2756e9a94b`) — 100% traffic; **sumber kebenaran** `wrangler deployments status`. Deploy manual `pnpm build` → `wrangler deploy`; CI masih build/typecheck sampai secret `CLOUDFLARE_API_TOKEN` di-set. |
| **Akun Cloudflare** | `491877dfe9bd12e5bce536e6da18da15` (ridwanafzn@gmail.com) |
| **KV SESSION** | `0caf957ffab8428687ada2d8bef1e809` |
| **Custom domain** | `ridwanafazn.my.id` + `www` (Workers Custom Domain, sertifikat aktif) |
| **DNS** | NS Cloudflare `bart` + `keira`; apex & `www` proxied ke Worker; record GitHub Pages sudah dihapus |
| **Admin login** | `https://ridwanafazn.my.id/admin/login` |
| **Dev server** | `http://localhost:4321/` (jalankan `pnpm dev`) |

---

## 3. Stack & versi

- **Astro 7.4.5** — public pages `prerender = false` (SSR), admin/preview SSR
- **@astrojs/cloudflare 14.4.7** — Workers, `wrangler deploy` (Pages **tidak** didukung)
- **wrangler 4.159.0**
- **Neon Postgres 18** + **Drizzle ORM 0.45.4** (`drizzle-kit 0.31.11`)
- **Better Auth 1.7.20** — scrypt via `@noble/hashes`, **bukan** Lucia/argon2
- **Cloudinary** — signed upload, transform URL (tanpa SDK)
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- Node 24.20.0, pnpm 12.14.0

---

## 4. Infrastruktur data

| Item | Nilai |
|---|---|
| Neon project | `portofx-v2` — id `odd-rice-47100012` |
| Region | `aws-ap-southeast-1` (Singapore) |
| Default branch | `main` — `br-cold-art-a134abi2` |
| Database | `neondb` |
| `.neon` link | ada (gitignored), CLI `neon` sudah login |
| DB nyasar | DB `portofx-v2` di project **Orchestrix** sudah **dihapus** |

### Isi database (diverifikasi 2026-11-15)

> **Pembaruan 2026-12-30:** **20 project**: 15 `published` (Professional 4 · Client 3 · Exploration 6 · College 2; semua punya cover) dan 5 `archived` (`gaspol-steam` tanpa cover, `nourishify`, `bakerman`, `orchestrix`, `zenithxzn`), 185 asset aktif.
>
> **Pembaruan 2026-12-06** (query baca-saja saat mengerjakan Fase 3): portfolios **18** (semua `published`), cover terpasang **18 dari 18**, assets **111** (10 tidak dipakai project mana pun), tidak ada cover/galeri yang menunjuk asset hilang. Tabel dan daftar slug di bawah adalah **arsip 2026-11-15**, bukan kondisi sekarang.

| Tabel | Jumlah |
|---|---|
| portfolios | **13** (semua `published`) |
| cover terpasang (`cover_image_id`) | **0 dari 13** ⚠️ |
| gambar galeri (total baris) | **54** |
| featured (`is_top_project`) | 3 — `neuroplastisism`, `smile-fest`, `jymz` |
| activities | 2 |
| profile | 1 |
| skills | 1 (5 kategori) |
| assets | **55** (bukan 1) |
| users/accounts | 1 (admin) |

Slug project (13, urutan tampil + jumlah foto galeri):
`neuroplastisism` (20), `zledger` (10), `arta` (0), `sela` (0), `open-house` (4), `smile-fest` (5), `jymz` (4), `vessel` (0), `orchestrix` (0), `zenithxzn` (0), `maqdis-travel` (0), `nourishify` (0), `bakerman` (11).

---

## 5. Auth & kredensial (JANGAN commit)

| Item | Lokasi |
|---|---|
| Admin email | `admin@portofx.dev` |
| Admin password | di `.env.local` → `ADMIN_PASSWORD` (default seed `admin12345` — **ganti sebelum go-live**) |
| DB URL | `.env.local` (`DATABASE_URL` pooled, `DATABASE_URL_UNPOOLED` direct) |
| Cloudinary | cloud `a5e2n4lq`, preset `ml_default` (Signed); key/secret di `.env.local` |
| Better Auth secret | `.env.local` (dev) & Worker secret (prod, random) |

Worker **secrets** (sudah di-set): `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `BETTER_AUTH_SECRET`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`.

Worker **vars** (`wrangler.jsonc`): `NODE_ENV`, `BETTER_AUTH_URL`, `AUTH_COOKIE_NAME`, `AUTH_COOKIE_DOMAIN`, `AUTH_COOKIE_SECURE`, `AUTH_TRUSTED_ORIGINS` (`https://ridwanafazn.my.id,https://portofx-v2.ridwanafzn.workers.dev`), `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_UPLOAD_PRESET`, `CLOUDINARY_FOLDER`.

> Neon MCP API key pernah dibuat (`id 3522743`, account-wide). Revoke bila perlu: `neon api-keys revoke 3522743`.

---

## 6. Arsitektur final

```
Internet
  │
  ▼
Cloudflare Workers (portofx-v2)
  ├─ Public: /, /about, /projects, /projects/[slug]  → SSR + cache 60s (caches.default)
  ├─ /admin/*  → SSR, guard Better Auth (middleware)
  ├─ /preview/portfolio/[slug] → SSR (draft preview)
  ├─ /api/auth/* → Better Auth handler
  ├─ /admin/api/* → CRUD (portfolio, assets, profile, skills, activities)
  ├─ /sitemap.xml → SSR + cache 60s (query DB, project baru langsung masuk)
  └─ /robots.txt → static
        │
        ├── Neon Postgres (Drizzle HTTP)
        └── Cloudinary (gambar)
```

- **Cache publik:** `/`, `/about`, `/projects*`, `/sitemap.xml` → `max-age=60, s-maxage=60, stale-while-revalidate=300` + `x-cache: HIT|MISS|BYPASS`. Kunci cache tanpa query string agar `?utm_*` tidak memecah cache. **Di dev cache mati** (sejak 2026-12-29); di produksi `?v=` diabaikan (cegah cache-busting/DoS).
- **Preview:** `/preview/*` wajib login (guard middleware yang sama dengan admin).
- `build.format: 'file'` masih aktif; **tidak ada route prerender** — semua halaman/endpoint SSR (kecuali aset statis).
- Middleware admin hanya jalan untuk `/admin/*`; public GET di-cache.

---

## 7. Peta file penting

```
db/
  schema/enums.ts|auth.ts|portfolio.ts|content.ts|index.ts
  client.ts            # Neon HTTP, load .env.local via dotenv
  seed.ts              # admin + credential account (hashPassword) + sample
  migrations/0000_*.sql
src/
  lib/db.ts            # Neon client runtime (astro:env/server DATABASE_URL)
  lib/auth.ts          # Better Auth + drizzleAdapter + trustedOrigins
  lib/content.ts       # data publik (Neon) + resolve cover/gallery
  lib/queries.ts       # data admin (CRUD, stats, asset map)
  lib/cloudinary.ts    # signUploadParams + getTransformUrl
  lib/validation/*     # Zod
  middleware.ts        # admin guard + public edge cache
  layouts/AdminLayout.astro   # sidebar/drawer/toast admin
  layouts/AuthLayout.astro    # shell login (tanpa sidebar/navbar)
  layouts/Layout.astro        # layout publik (memasang html.site + styles/site.css)
  components/{SectionHead,Section,ProjectCard,PortraitCard,Fold}.astro, brand.ts  # komponen publik
  lib/org-logos.ts|experience.ts      # logo organisasi, terjemahan bulan dan jenis kerja
  components/ProjectLedger.astro      # (tidak dirender) daftar proyek lama
  components/ProjectTrail.tsx         # (tidak dirender) image trail desktop-only
  components/SfxSpark.tsx             # island Preact: ClickSpark tombol SFX
  components/Icon.astro               # inline SVG (tanpa icon font)
  components/HeroGlobe.astro          # (tidak dirender) globe three.js
  components/HeroSorot.astro          # (tidak dirender) hero lama; hero sekarang ada di pages/index.astro
  components/ProjectDetail.astro + ProjectLightbox.astro  # isi halaman project (publik + preview)
  components/admin/{MediaPicker,MediaLibrary,LinksEditor,TagInput,NarrativeEditor}.tsx  # island Preact admin
  lib/media.ts|media-types.ts|narrative.ts, scripts/admin-form.ts   # helper client admin
  lib/asset-purge.ts|cloudinary-sign.ts, lib/validation/errors.ts    # server: hapus asset, tanda tangan, error per field
  lib/attention.ts, components/admin/AttentionItem.astro             # Fase 3: sinyal "Perlu perhatian" (murni, tanpa DB)
  scripts/portfolio-list.ts|command-palette.ts                       # Fase 3: interaksi daftar project, palet Ctrl+K
  pages/index.astro|about.astro|projects/index.astro|projects/[id].astro  # SSR
  pages/preview/portfolio/[slug].astro
  pages/sitemap.xml.ts
  pages/admin/*        # dashboard, portfolio (list/new/edit), profile, skills, activities, assets
  pages/admin/api/*    # portfolio (+publish/archive/duplicate/restore/reorder), assets (+sign-upload), profile, skills, activities
  pages/api/auth/[...all].ts
```

---

## 8. Gotchas / hal yang mudah bikin bingung

1. **Astro 7:** `output: 'hybrid'` **sudah dihapus**. Pakai `output: 'static'` + `prerender=false` per route (sekarang public SSR).
2. **`getStaticPaths` dev caching:** dulu bikin data baru 404 di dev. Sekarang public sudah SSR; tidak relevan.
3. **Zod `.partial()` mewarisi `.default()`** → PATCH parsial pernah menimpa `status/techStack/highlights/links`. **Sudah diperbaiki** dengan memfilter hanya key yang dikirim (`src/pages/admin/api/portfolio/[id].ts`). Jangan hapus filter itu.
4. **`astro:env` types** digenerate saat build. Setelah menambah env var baru, `pnpm typecheck` bisa gagal sampai `pnpm build` dijalankan sekali.
5. **Script Node** (`db/seed.ts`, dll.) membaca `.env.local` via `dotenv.config({ path: ['.env.local','.env'] })` — jangan ganti ke `import 'dotenv/config'` (hanya `.env`).
6. **better-auth di workerd:** `optimizeDeps.exclude: ['better-auth', '@neondatabase/serverless', 'drizzle-orm']` di `astro.config.mjs` — jangan dihapus.
7. **Cloudinary:** preset `ml_default` (Signed). Upload lewat `/auto/upload`; signed params dari `/admin/api/assets/sign-upload`. Hapus asset yang tidak dipakai dari admin = **permanen** (soft delete DB + objek Cloudinary dihapus, kode Fase 2, sudah teruji (konfirmasi pemilik, 2026-12-16)).
8. **Cache publik 60s:** perubahan DB tidak langsung jika URL sama. Di dev cache mati (`x-cache: BYPASS`); di produksi `?v=` **diabaikan**, tunggu ≤60 dtk atau hard refresh.
9. **Deploy:** `pnpm build` → `pnpm exec wrangler deploy`. `wrangler deploy` **tidak** build. Sitemap sekarang SSR, jadi build tidak lagi merender halaman yang query DB (CI tetap menyuplai `DATABASE_URL` untuk env schema).
10. **Domain kanonik** `ridwanafazn.my.id` (cookie host-only). Login admin di domain ini; `www` di-redirect 301 di middleware sebelum auth. workers.dev tetap di trusted origins sebagai fallback.
11. **Sanity** sudah dihapus dari kode/deps. Project Sanity (`exvebwem`) masih ada di cloud tapi tidak dipakai; token tidak disimpan.
12. **Jangan** taruh `BETTER_AUTH_SECRET`/API secret di `wrangler.jsonc` vars.
13. **Jangan jalankan `pnpm build` saat `pnpm dev` hidup** — dev server (workerd) bisa korup dan semua route jadi 500 (`fetch failed`). Kalau terjadi: `pnpm exec astro dev stop` lalu `pnpm dev` lagi.
14. **`/preview/*` wajib login**; kalau tidak, middleware redirect ke `/admin/login?redirect=...`. Jangan hapus guard ini (draft bisa bocor).
15. **Form login admin harus submit via `fetch`** ke `/api/auth/sign-in/email` (JSON), bukan `<form method="post" action=...>` native — native POST akan mendarat di response JSON Better Auth, bukan redirect ke `/admin`.
16. **Halaman login pakai `AuthLayout`** (tanpa sidebar/navbar admin). Jangan ganti balik ke `AdminLayout`.
17. **`profile.cv_url`** (migrasi `0001_*`) = satu sumber URL CV untuk tombol Resume desktop dan mobile. Edit lewat `/admin/profile`.
18. **Activities editable** lewat tombol Edit di `/admin/activities` (PATCH). PATCH memfilter key yang dikirim agar `order`/`highlights` tidak ter-reset default Zod.
19. **Profile PUT di-merge dengan row existing** — jangan kembalikan ke `upsertProfile(parsed)` langsung, karena form hanya mengirim sebagian field (experience/education/stats bisa hilang).
20. **Sidebar admin collapsible** (desktop): state di `localStorage['admin-sidebar']`, kelas `sidebar-collapsed` di `<html>`. Judul dokumen memakai **Ridwan Pages**; brand sidebar **ridwanafazn**.
21. **Urutan project** diubah lewat drag & drop di `/admin/portfolio` (endpoint `POST /admin/api/portfolio/reorder`, body `{ ids: string[] }`). Drag hanya aktif saat filter **Semua**; kolom `order` tidak ditampilkan.
22. **Pengalaman** diedit di `/admin/profile` (tambah/hapus/seret urutan). Urutan array = urutan tampil di `/about`; disimpan saat form disubmit.
23. **Dashboard** memakai grid stat + aksi cepat; tombol `+ Project` di header sudah dihapus (buat project dari halaman Portfolio atau aksi cepat).
24. **Admin styling sharp**: tidak ada `rounded-*`, tanpa backdrop blur, transisi 150ms (color/opacity), tanpa hover translate. Jangan tambahkan kembali komponen rounded di area admin.
25. **Multi-upload asset**: `/admin/assets` menerima banyak file sekaligus (input `multiple` + drag & drop), upload paralel maks 3, signature Cloudinary diminta sekali per batch, progress bar + daftar error per file.
26. **Galeri project**: transform Cloudinary `c_limit,w_1600,q_auto,f_auto` (rasio asli, bukan resolusi penuh). Layout **slider Play Store style** (`.gallery-track` + `.gallery-item`, scroll-snap per kartu), tanpa scrollbar bawaan; tombol prev/next dengan state disabled + progress bar tipis. **Kartu memakai rasio asli (tanpa crop): tinggi seragam `--gallery-card-h: clamp(15rem,28vw,19rem)`, lebar mengikuti rasio gambar** (aturan `.gallery-item img`), jadi screenshot portrait tetap utuh. Caption = nama file tanpa ekstensi, teks polos tanpa background. Klik gambar membuka lightbox blur dengan counter + prev/next + keyboard (Escape/←/→); klik area luar gambar menutup. Dirender lewat slot `overlay` di `Layout` agar menutup navbar. Navbar publik memakai frosted glass (`backdrop-blur-md`). Urutan halaman: header (judul, deskripsi, Peran/Stack) → baris tautan → banner 16:9 → narasi → galeri → Hasil → proyek berikutnya.
27. **Sejak 2026-12-29 dev tidak memakai cache halaman** (`bypass = isDev` di middleware; `?v=` tidak lagi diperlukan). "No Astro CSS at index N" muncul bila tab lama meminta `<style>` komponen yang sudah dihapus; Vite menyiarkan error itu ke semua tab. Plugin dev `removedStyles` di `astro.config.mjs` menjawabnya dengan isi kosong sebelum masuk ke Vite. Catatan lama: **Middleware cache juga jalan di dev.** HTML publik di-cache 60s oleh `caches.default` (kunci tanpa query string). Setelah edit komponen, request biasa masih mengembalikan HTML **lama**. Di dev buka dengan `?v=<timestamp>` (bypass); di produksi `?v=` diabaikan.
28. **Navbar scroll-state** memakai atribut `[data-scrolled]` + aturan CSS unlayered di akhir `global.css`. Jangan pindahkan aturan itu ke dalam `@layer utilities` — utility Tailwind (`bg-background/70`) akan menang dan navbar tidak pernah solid.
29. **Browser Cache TTL Cloudflare = `0` sejak 2026-11-16.** Sebelumnya `14400`, sehingga setiap response `CF-Cache-Status: HIT` membawa `max-age=14400` (4 jam): browser pengunjung menahan HTML lama sampai 4 jam, dan HTML lama itu bisa menunjuk aset ber-hash yang sudah tidak ada setelah deploy. Dengan `0` (“Respect Existing Headers”), HTML memakai `max-age=60` dari `src/middleware.ts`; aset ber-hash tetap `max-age=31536000, immutable`. Pengunjung yang sudah terlanjur menyimpan salinan 4 jam tidak bisa dipaksa update (purge Cloudflare tidak menyentuh browser) — hard refresh atau tunggu kedaluwarsa.
30. **Globe tidak boleh melempar error.** Semua jalur gagal (WebGL tidak ada, renderer gagal, tekstur 404, `webglcontextlost`) harus berakhir di `data-failed`. Jangan hapus cek `webglAvailable()` / `try/catch` renderer; kalau dihapus, satu GPU bermasalah membuat unhandled rejection dan halaman terlihat setengah jadi.
31. **`prefers-reduced-motion` mematikan rotasi globe**, bukan memperlambat. Kalau ingin mengubah perilaku, ubah `syncMotion()` di `src/scripts/hero-globe.ts` — jangan menambah `ROTATION_SPEED` baru yang selalu jalan.
32. **OG image selalu dirender** oleh `Layout.astro` dengan default `/og.png`. Jangan kembalikan ke conditional `ogImage && ...`; project tanpa cover/galeri akan kehilangan kartu share.
33. **Canonical hanya untuk halaman indexable.** `Layout` melewatkan `<link rel="canonical">` bila `noindex` (404/500/preview). Jangan menambahkan canonical manual di halaman error — itu menyuruh Google mengindeks halaman yang justru dilarang.
34. **`getProjectById` mengembalikan `null` untuk slug tidak ada**, bukan throw. Throw hanya untuk kegagalan DB supaya tampil 500. Jangan kembalikan `throw` untuk not-found: nanti semua error database berubah jadi 404 palsu.
35. **Data publik kosong bukan error.** `getAllProjects`/`getSkills`/`getActivities` boleh `[]`; `getTopProjects` fallback ke 3 project teratas. Halaman wajib punya empty state, bukan asumsi minimal 1 baris.
36. **CSP punya allowlist** di `contentSecurityPolicy()` (`src/middleware.ts`). Script/style eksternal, font, atau iframe baru harus ditambahkan ke situ. `'unsafe-inline'` disengaja untuk inline script Astro; jangan hapus tanpa memberi nonce/hash.
37. **Rate limit login** = binding `LOGIN_RATE_LIMIT` (10/60 dtk per IP, `wrangler.jsonc`). Middleware fail-open; Better Auth memakai `cf-connecting-ip` lewat `advanced.ipAddress`. Jangan hapus binding saat mengubah Worker.
38. **`import.meta.env.DEV` salah di dev Cloudflare** (`false` karena `NODE_ENV=production`). Untuk percabangan dev pakai `import.meta.env.MODE === 'development'`. Kalau memakai `DEV`, bypass `?v=` mati dan CSP dev memakai aturan produksi.
39. **`astro:env` server `access: 'public'` di-inline saat build.** Nilai dari `.env.local` ikut masuk ke bundle produksi, jadi jangan dipakai untuk konfigurasi yang berbeda per environment (URL, trusted origins). Gunakan `access: 'secret'` agar dibaca dari Worker env saat runtime. Ini penyebab bug “Invalid origin” 2026-11-16.
40. **Simpan project di admin dulu merusak galeri (diperbaiki dan di-deploy 2026-12-05).** Form edit menyusun `gallery` dari urutan checkbox picker (urut upload), membuang `caption`/`alt`, dan menghilangkan galeri/cover di luar 100 asset terbaru. Live diverifikasi: simpan tanpa menyentuh galeri tidak mengirim `gallery` (diuji dengan request yang dicegat di browser, tanpa menulis data). Aturan sekarang ada di `docs/AGENTS.md` gotcha 32.

### Kategori project — SELESAI, LIVE (deploy `2142aae3`, sebelumnya `2cf85877`; migrasi 0002–0003, 2026-12-12)

- Kolom `portfolios.category` (`professional` | `client` | `exploration` | `college`), terpisah dari `status`. Daftar dan label di `db/schema/enums.ts`. Admin: dropdown di form tambah/edit, label di daftar project. Publik: tab di `/projects`.
- Migrasi `db/migrations/0002_mighty_nighthawk.sql` menambah kolom **dan** mengisi 4 professional + 3 client per slug; sisanya exploration.
- **Revisi (2026-12-12):** kategori `college` (Jymz, Bakerman, Khatsphere, Nourishify) lewat migrasi data `0003_college_category.sql`, sudah di produksi; sekarang 4 professional, 3 client, 7 exploration, 4 college. `/projects` memakai pagination 10 per halaman.
- Migrasi 0002 sudah dijalankan di database produksi sebelum deploy (urutan ini wajib).
- Diuji di cabang Neon sementara (sudah dihapus): tab desktop + ponsel 375px (tab wrap di ponsel dicek ulang setelah migrasi), ubah kategori di admin, duplikat, nilai tak dikenal ditolak (400).

### Hero Sorot di homepage — LIVE (2026-12-10, deploy `8ea6f1bb`; pertama `5be06ad3`)

- **Homepage `/` memakai `HeroSorot`** (menggantikan HeroAbstract; komponen lama masih ada di repo untuk rollback cepat). Halaman sementara `/preview/hero` sudah dihapus.
- **File:** `src/components/HeroSorot.astro` (markup + script `is:inline type="module"`, id berawalan `hs-`) + `src/styles/hero-sorot.css` (semua selektor di bawah `.hsorot`; `--hs-track` = panjang trek, juga dipakai gradien gutter mobile di `global.css`). Edit langsung; prototipe/generator lama sudah pensiun. Gambar: `public/images/hero-sorot/{ridwan,chrollo}{-720,-900,}.webp` (cutout 1086×1448 + varian 720/900 lewat `srcset`; preload di `index.astro` memakai `imagesrcset` yang sama).
- **Isi layar pertama:** **latar krem + matahari oranye, judul tinta, latar teknis (penggaris, kisi, arsiran, butiran)** (2026-12-10, **live**, deploy `8ea6f1bb`, commit `77652e1`; detail `docs/DESIGN.md` §0.1b; gutter ponsel di `global.css` ikut `#efece5`); judul "Software Engineer" Bricolage `min(19vw,31svh)` (HP `min(19vw,19svh)`), turun ke `top:clamp(90px,17vh,200px)` (HP `clamp(116px,21svh,180px)`), **diam total**; desktop: judul rapat di belakang sosok + outline "Engineer" di depan badan (`#hs-front`); HP: kedua baris utuh di atas kepala, tanpa outline (tanpa animasi masuk, napas, atau parallax); potret di depan huruf; kanan bawah "AI · Backend · Fullstack" + "Keep it simple, **make it scale.**" (oranye terang `#ff7a2e` di atas penanda tinta, kontras ±7,4:1), tanpa tautan atau penanda scroll; matahari tidak bulat sempurna (`mask` SVG); HP: katakana di bawah judul; kutipan bertanda "HxH". Tanpa navbar, tanpa tombol, **tanpa suara**. Lampu sorot (radius 16% sisi layar terpendek, HP 23%; kursor; HP: tahan 220 ms lalu geser) mengganti sosok jadi Chrollo + quote (6 kutipan bijak dari Hunterpedia).
- **Scroll 275svh (meniru video referensi):** huruf membuyar → zoom wajah → Ridwan berubah wujud jadi Chrollo (larutan noise dari wajah, tepi oranye + bara) → quote → Chrollo terbakar dari kepala ke bawah jadi serpihan ungu/emas. **Snap dua arah (2026-12-10, permintaan pemilik: "turun sedikit langsung otomatis, begitupun naik"):** keputusan diambil dari *input*, bukan posisi scroll. Di area hero, satu tik roda / geser jari >8px / ↓ PageDown Spasi End ke bawah → diantar (tween `scrollTo` instant per frame, easing in-out, 0,7–2,4 dtk) sampai bawah hero tepat di atas layar, sehingga garis oranye section profil jatuh tepat di bawah navbar (celah `--hero-bottom-gap`). Dari titik itu (atau dari mana pun di area hero), input ke atas (↑ PageUp Home juga) → diantar kembali ke `scrollY 0`; morph, quote, dan terbakar ikut terputar maju/mundur. Lebih jauh di bawah, scroll ke atas normal sampai masuk area hero. Selama perjalanan, input searah ditelan dan input berlawanan membalik arah; sisa inersia trackpad setelah tiba ditelan selama alirannya belum putus (maks 1,5 dtk). Jaring pengaman: kalau posisi masuk ke tengah hero lewat input lain (fling, scrollbar) ≤1,2 dtk setelah input pengguna, perjalanan dilanjutkan ke arah geraknya. Reduced motion: mati. Catatan: video pemilik pukul 19.02 masih menunjukkan perilaku lama (nyangkut di tengah morph); kemungkinan besar homepage lama dari cache edge dev 60 dtk (`.wrangler/state/v3/cache`, lihat gotcha di bawah). Lembar profil krem di hero **dihapus**, jadi homepage tidak lagi query `getAllProjects`. Transformasi di `<canvas>`, digambar ulang hanya saat progres scroll berubah.
- **Performa (2026-12-10):** script jalan sebagai module inline (setelah parse, tanpa layout paksa); medan noise + gambar Chrollo dimuat saat idle setelah `load`; satu `fetch` per gambar → `createImageBitmap` (decode di luar main thread); varian Chrollo mengikuti varian Ridwan yang dipilih `srcset` (regex hanya mengganti nama file, bukan host `ridwanafazn`), dan `<img>` sorot memakai object URL dari blob yang sama (tanpa unduhan ganda); `getBoundingClientRect` dibaca sekali per frame; mask radial + gambar Chrollo hanya aktif selama sorot menyala (`.spot-on`); `drop-shadow` diganti bayangan lantai gradien; loop rAF hanya hidup saat hero terlihat dan mulai setelah `load`/scroll pertama. Lighthouse 12 pada `pnpm build` + `astro preview` di belakang proxy brotli lokal: **desktop 97–100**; **mobile 61–96** (run terbaik TBT 30–90 ms, LCP 2,6–2,7 dtk). Rentang mobile lebar karena satu tugas render "Unattributable" yang muncul tak menentu di Chrome headless mesin lokal; situs live (hero lama) yang diukur di sesi yang sama juga melompat 73–86. Angka stabil sebaiknya diambil dari PageSpeed Insights setelah deploy. Catatan: `astro preview` lokal tidak mengompresi HTML (254 KB vs 57 KB di Cloudflare), jadi tanpa proxy skor mobile lokal tampak jauh lebih buruk. Sisa audit aksesibilitas (91) ada di section lama: `aria-label` di `span.land-hl` dan `div > p` di `dl.land-spec-grid`.
- **Pintu admin:** tiga klik/ketuk cepat di tulisan Jepang vertikal kiri → `/admin` (diuji: diarahkan ke login).
- **Layout:** prop `heroPreload` (default `true`); homepage mematikannya dan mem-preload `ridwan.webp` sendiri. Gutter mobile `html.page-home` mengikuti krem panggung `#efece5` sepanjang trek hero.
- **Gotcha dev:** cache edge middleware (60 dtk) di dev disimpan miniflare di `.wrangler/state/v3/cache` dan **bertahan walau dev server di-restart**. Gejalanya: homepage memakai CSS/markup lama. **Tidak berlaku lagi sejak 2026-12-29** (cache mati di dev); masih berlaku untuk `astro preview`.
- **Uji di HP** (sorot jari, transformasi, snap dua arah): sudah teruji (konfirmasi pemilik, 2026-12-16). Di dev, toolbar Astro ikut mem-fetch gambar (termasuk `blob:` → error CSP di konsol); itu hanya dev.

### Sinkron konten dengan CV (rekrutmen) — SELESAI + DEPLOY (2026-12-06)

- Acuan: CV `Ridwan Ahmad Fauzan CV 12 2026.pdf` milik pemilik. Isi situs yang bertentangan dengan CV diperbaiki; **tidak ada sertifikasi Google ACE** (yang ada: Bangkit 2024 Cloud Computing, lulus distinction).
- **Kode:** spec strip homepage *Based in* = Subang, Indonesia + catatan “Siap relokasi & WFO di seluruh Indonesia”; JSON-LD `address` Subang; meta `/` dan `/projects` diperbarui; `/about` menambah label stat `Magang Industri` + kalimat relokasi; 6 ikon brand baru.
- **Database produksi (langsung, bukan migrasi):** `profile.experience` (6 entri sesuai CV, Instructor SMK teratas; Smile Fest Apr–Jun 2026), `certifications` (BNSP, Google Cloud Computing Foundations, Cisco, Oracle), `stats` (Aktif sejak 2025, 3 magang, 13 proyek, 4 sertifikasi), `education`, `skills.categories` (7 kategori), `portfolios.order` (zLedger pertama) + `is_top_project` (zLedger, SELA, Aletheia), deskripsi/stack/tautan repo Khatsphere, The Bil Math, Nourishify. Cadangan keadaan sebelumnya disimpan lokal di luar repo (JSON) oleh sesi ini.
- **Revisi lanjutan (2026-12-06):** catatan relokasi jadi “open to relocation” (huruf kecil, 11px); `skills` tanpa TypeScript, Astro, Livewire, Tailwind CSS (DB); footer tanpa ikon `>_`, copyright + tautan sosial dalam kotak bergaris (ponsel: tanpa “Built with Astro”, tautan sosial satu baris kompak). Deploy: `b948a029-c799-424e-b873-12d610285afb`, lalu footer ponsel kompak `8dd55c4c-f144-41dd-94a5-985114430203`.
- **Deploy:** `429e22ba-c539-41ac-a087-32688c04575f` (rollback: `15338db6-e0dc-47f5-af84-0e2756e9a94b`). Live 200 dan berisi konten baru: `/`, `/about`, `/projects` (urutan zLedger, SELA, Aletheia), `/projects/khatsphere`, `/projects/zledger`.

### Admin UX Fase 1 — SELESAI + DEPLOY `0d72a706` (2026-12-06)

Rancangan: galeri sulit dicari/diurutkan, upload terpisah halaman, Assets terpotong 100. Isi Fase 1:
- **Media Picker v2** (`MediaPicker.tsx`, `MediaLibrary.tsx`): galeri terpilih saja dengan nomor urut, caption/alt, seret ⠿ + tombol ◀ ▶, ★ jadikan cover, ✕ lepas; slot cover + preview banner 16:9 (aturan situs: cover → foto landscape pertama); dialog pustaka dengan cari nama file, filter Semua/Belum dipakai/Terpilih, "dipakai di …", upload inline (pilih/tarik/Ctrl+V) yang otomatis terpilih, Esc + kembalikan fokus. Menggantikan `AssetPicker.astro`.
- **Form project:** "Belum disimpan" + Ctrl/Cmd+S + `beforeunload`; error API terbaca (`readApiError`); toast aman (`textContent`).
- **Assets:** berhalaman 48, cari, filter Belum dipakai, nama/dimensi/pemakai, Hapus selalu terlihat, tempel Ctrl+V; hapus yang masih dipakai → 409 lalu konfirmasi `?force=1`. Batas 100 asset hilang (`searchAssets`). `POST /admin/api/assets` kini divalidasi Zod.
- **Pintu admin:** triple-klik/ketuk jendela GIS Sentry di hero → `/admin` (DESIGN §0.2).
- **Diverifikasi:** `pnpm typecheck` dan `pnpm build` hijau. Picker diuji di harness sementara (data tiruan, sudah dihapus): urutan, caption, cover, kontrak `FormData` (tanpa perubahan = tidak kirim `gallery`/`coverImageId`), cari/filter, Enter tidak men-submit, upload tiruan + file non-gambar ditolak, Esc/fokus. Triple-klik diuji di dev: 2 klik tetap di `/`, 3 klik → `/admin/login?redirect=%2Fadmin`.
- **Halaman admin asli** (assets, edit/new project, simpan, upload): sudah teruji (konfirmasi pemilik, 2026-12-16). **Dev server memakai DB Neon produksi**: Simpan/Hapus/Upload di dev mengubah data live.
- **Belum dikerjakan di Fase 1:** form Links/Tech stack/`##`, hapus objek Cloudinary, preview identik → dikerjakan di Fase 2 (di bawah). Fase 3 dikerjakan setelah Fase 2.

### Admin UX Fase 2 — SELESAI + DEPLOY `0d72a706` (2026-12-06)

Dikerjakan di atas Fase 1. Isi:
- **Error per field:** server mengembalikan `{ error, issues, fields }` berbahasa Indonesia (`src/lib/validation/errors.ts`); form menandai field merah + pesan + fokus ke yang pertama; Ctrl+S/tombol menjalankan `reportValidity()` dulu. Slug ganda → 409 di field Slug.
- **Editor Links** (`LinksEditor.tsx`): baris label + URL, seret/▲▼, link pertama = "Tombol utama", baris setengah terisi ditandai, URL otomatis `https://`. **Tidak ada pemilih ikon**: `icon` tidak dirender di situs mana pun; nilai lama dipertahankan.
- **Tech stack** (`TagInput.tsx`) chip + saran dari project lain; **Narasi** (`NarrativeEditor.tsx`) tombol `##`, penghitung, Tulis/Pratinjau, `parseNarrative` bersama di `src/lib/narrative.ts`.
- **Slug terkunci** di edit (tombol Ubah + peringatan); **Urutan dihapus dari form** (project baru → urutan terakhir via `nextPortfolioOrder`). Payload edit tidak lagi mengirim `order`.
- **Assets:** hapus asset yang tidak dipakai kini **permanen** (soft delete + `destroyImage` Cloudinary); dipakai + `?force=1` hanya disembunyikan. **Hapus massal**: kotak centang, "Pilih yang belum dipakai", `POST /admin/api/assets/bulk-delete`.
- **Preview identik:** `ProjectDetail.astro` + `ProjectLightbox.astro` diekstrak dari `/projects/[id]` dan dipakai juga oleh `/preview/portfolio/[slug]` (`getProjectForPreview`); penanda preview melayang di bawah. `getPortfolioBySlug`/`getAssetMetaMap` yang tak terpakai lagi dihapus.
- **Diverifikasi:** `pnpm typecheck` hijau; semua .astro yang diubah lolos kompilasi `@astrojs/compiler`. Island diuji di harness sementara (sudah dihapus): kontrak `FormData` (tidak disentuh = tidak dikirim), chip (Enter/koma/tempel/dedupe/Backspace/saran, tag 45 huruf dipotong 30), links (urutan, ikon lama `weird-legacy-icon` utuh, setengah terisi, normalisasi URL, Enter tidak submit), narasi (sisip di akhir/tengah, pratinjau, batas 5000), error per field (muncul, hilang saat diedit, tidak menyapu `aria-invalid` island). Terjemahan error dicek dengan skema Zod asli (Indonesia, slug ganda dari error Postgres langsung maupun `cause`). Halaman publik `/projects/{gis-sentry,zledger,bakerman}` dibandingkan sebelum/sesudah ekstraksi: markup identik (selisih hanya urutan tag `<script>`). Preview diuji lewat harness yang memakai komposisi sama: artikel + lightbox identik dengan publik, lightbox membuka/Esc menutup, slug tidak ada → 404. Tanda tangan Cloudinary cocok dengan contoh dokumentasi.
- **Bug yang ketangkap saat uji (sudah diperbaiki):** hidrasi Preact mengosongkan `<textarea>` narasi (simpan akan menghapus `longDescription`), tempel daftar multi-baris menyatu ("Go\nastro" → "Goastro"), pembersih error menghapus `aria-invalid` milik island. Lihat `docs/AGENTS.md` gotcha 36–37.
- **Alur dengan login dan data produksi** (termasuk `destroyImage` dan hapus massal): sudah teruji (konfirmasi pemilik, 2026-12-16). `pnpm build` dijalankan setelah Fase 3 dan mencakup Fase 1–3.
- Fase 3 (dashboard "perlu perhatian", cari + urut di daftar project, Urungkan hapus, `Ctrl+K`) dikerjakan setelahnya (di bawah).

### Admin UX Fase 3 — SELESAI + DEPLOY `0d72a706` (2026-12-06)

Dikerjakan di atas Fase 1–2. Isi:
- **Dashboard "Perlu perhatian"** (`getAttentionReport` → `buildAttention` di `src/lib/attention.ts`, murni tanpa DB): satu baris per project dengan penanda apa yang kurang. Merah: *Gambar hilang* (cover/galeri menunjuk asset terhapus atau id bukan UUID; semua status kecuali arsip) dan *Tanpa cover*. Abu: *Tanpa galeri / narasi / link* (hanya project **published**; draft yang sedang digarap tidak ditegur). Di kepala kartu: "N draft belum dipublish" → `/admin/portfolio?status=draft` dan "N gambar belum dipakai" → `/admin/assets?filter=unused`. Lima baris pertama tampil, sisanya di `<details>`. Gagal memuat = bagian ini hilang, dashboard tetap jalan.
- **Daftar project:** kolom cari (judul, slug, role, teknologi; disaring di klien karena seluruh daftar, maks 100, sudah dimuat; `?q=` ikut URL) dengan hitungan "X dari N". **Ponsel: tombol ▲▼ di kartu** (layar sentuh tidak bisa menyeret). Tabel dan kartu selalu disinkronkan; simpan di-debounce 600 ms dan diserialkan, plus `keepalive` bila tab ditutup sebelum jeda habis. Urutan **terkunci** saat mencari atau saat filter status aktif. Desktop tetap hanya seret (belum ada ▲▼ untuk keyboard di tabel).
- **Urungkan hapus:** hapus tidak lagi memakai `confirm()` dan tidak me-reload; baris hilang dari DOM dan toast "“X” dihapus · **Urungkan**" tampil 8 dtk (berhenti menghitung saat disorot/difokus). Urungkan → `POST /admin/api/portfolio/[id]/restore` (`restorePortfolio`, hanya baris yang memang terhapus) lalu reload. **Tidak ada halaman "Sampah"**: setelah toast hilang, project terhapus hanya bisa dipulihkan lewat DB.
- **Ctrl/Cmd+K** (`src/scripts/command-palette.ts`, markup di `AdminLayout`): `<dialog>` modal + combobox/listbox berisi Aksi (project baru, upload, gambar belum dipakai, lihat situs, logout), Halaman (nav admin), dan Project (dimuat malas dari `GET /admin/api/portfolio?lite=1`, cache 30 dtk). Tombol "Cari" di header untuk layar sentuh. Tidak terbuka bila dialog modal lain (pustaka gambar) sedang terbuka; Ctrl+S di dalam palet tidak menyimpan form di belakangnya.
- **Toast** `window.toast(pesan, tipe, { action, duration })`: opsi baru `action` (tombol) dan `duration`; panggilan lama tidak berubah.
- **Diverifikasi:** `pnpm typecheck` hijau; semua .astro yang diubah lolos kompilasi `@astrojs/compiler`. `buildAttention` diuji dengan 9 skenario sintetis dan **data produksi (baca-saja)**: 10 project bisa dilengkapi (tanpa galeri/narasi/link), 0 gambar hilang, 10 gambar yatim. Template asli daftar project dan dashboard diuji lewat salinan sementara (data dan `fetch` palsu, sudah dihapus): cari (huruf besar/kecil, multi-kata, nol hasil, Esc), hapus + Urungkan (DELETE lalu POST restore, baris hilang di tabel dan kartu, hitungan, tombol ▲▼ di ujung), ▲▼ dengan klik nyata di 375px (fokus tetap, tiga ketukan = satu simpan), seret (urutan benar, kartu ikut), terkunci saat mencari, gagal simpan → toast + reload; palet: Ctrl+K/Esc nyata/backdrop, cari, panah + wrap, Enter, Ctrl+S tidak bocor, dihalangi modal lain, jalur 401 (pesan jelas, halaman/aksi tetap jalan), tampilan 375px.
- **Diuji di halaman asli setelah login (2026-12-06, tanpa menulis data):** `/admin` (kartu "Perlu perhatian" = 10 project + "10 gambar belum dipakai", cocok dengan query), `/admin/portfolio` (cari: "fullstack" 9 dari 18, teknologi, nol hasil, `?q=` ikut URL), palet Ctrl+K dengan tombol asli (18 project nyata dimuat, "gis" → GIS Sentry, Esc menutup), halaman edit project memuat normal, Ctrl+K **tidak** terbuka saat pustaka gambar terbuka lalu terbuka setelah Esc. `GET /admin/api/portfolio?lite=1` = 200, 18 baris `{id,title,slug,role,status}` (2,5 KB vs 36 KB versi penuh). `POST .../restore` pada project yang tidak terhapus dan pada id fiktif = 404 (rute terdaftar, tidak mengubah baris).
- **Hapus + Urungkan, simpan urutan, simpan edit project:** sudah teruji (konfirmasi pemilik, 2026-12-16).
- **Build (2026-12-06):** dev server dihentikan (`astro dev stop`, gotcha 13), `pnpm build` **hijau** (±12 dtk, 0 peringatan) untuk Fase 1–3; `dist/` memuat rute `restore`, palet, dan kartu "Perlu perhatian" (dicek lewat grep). Dev server dinyalakan lagi (`preview_start dev`; start pertama ±40 dtk karena Vite mengoptimalkan ulang dependensi) dan sehat: `/`, `/about`, `/projects` 200, `/admin` 302 tanpa sesi, sesi login panel Browser tetap valid. ****Di-deploy** sebagai `0d72a706-fc54-4deb-b103-211a3d032d42` (rollback `8dd55c4c-f144-41dd-94a5-985114430203`); smoke test live: `/`, `/about`, `/projects` 200, `/admin` 302.


### Landing motion + /about & /projects + performa — SELESAI + DEPLOY (2026-12-06)

- Branch `feat/landing-motion` (**di-merge ke `main` 2026-12-16**). Detail desain: `docs/DESIGN.md` §0.3–0.5.
- Isi tidak berubah. Landing terang dengan bahasa visual hero + GSAP (ScrollTrigger, SplitText) setelah idle; scroll native. `/projects` arsip ledger (baris tinta saat hover, tanpa GSAP); `/about` meta gaya spec strip + garis pengalaman. Headline hero ±20% lebih besar.
- Performa (Lighthouse mobile, live): homepage skor 61 → 89–96, TBT 1.580 → 0–20 ms, Speed Index 6,5 → 2,1–2,6 dtk; `/projects` 95 → 98; `/about` 95. Penyebab utama dulu: noise `feTurbulence` seukuran hero (sekarang tile 160px). CSS di-inline, marquee dijeda di luar layar, thumbnail ledger 240×150.
- **Deploy:** `15338db6-e0dc-47f5-af84-0e2756e9a94b` (commit `ea4ed02`). Live 200: `/`, `/about`, `/projects`, `/projects/sela`, `/sitemap.xml`.

### Bagian proyek: banner didahulukan + lima perbaikan — SELESAI + DEPLOY `8ef53c91` (2026-12-25)

- `ProjectDetail.astro` (halaman publik + preview admin): urutan jadi tautan Arsip proyek → **banner** → judul/deskripsi/tautan/Peran/Stack → narasi. Menggantikan urutan "header lalu banner" dari 2026-12-06 di bawah; aturan sumber banner (cover → galeri landscape pertama) tetap.
- H1 lebih kecil bila ada banner (24–32px, diperkecil lagi 2026-12-25 deploy `4ba4f08b`); project tanpa banner (saat ini Gaspol Steam) memakai ukuran lama. Banner tanpa `reveal` (elemen LCP) dan selebar layar di ponsel.
- `/projects` (`ProjectLedger variant="archive"`): banner 16:9 (ponsel selebar layar di atas judul), kalimat pertama `description` di tiap baris, ImageTrail dilepas karena menutup deskripsi. Homepage (`compact`) tidak berubah. Field baru `Project.previewSrcset` (480/800/1200).
- `/projects/[id]`: `highlights` jadi blok **Sorotan** di atas galeri; `caption` galeri tampil di bawah gambar; "Proyek berikutnya" memakai banner.
- Dicek di dev: 390, 768, 1024, 1366, 1440 px; filter kategori, halaman 2, lightbox, project tanpa banner; tanpa overflow horizontal di ponsel; `tsc` dan `pnpm build` hijau. Lighthouse belum diukur ulang.
- **Konten yang masih perlu pemilik:** ARTA di urutan pertama tetapi halamannya nyaris kosong dan kalimat pertama deskripsinya berbunyi seperti catatan internal; Orchestrix, Zenithxzn, Maqdis Connect tanpa narasi/galeri/tautan; Gaspol Steam tanpa banner; 10 dari 12 galeri tanpa caption.
- (Usang sejak 2026-12-29: dev tidak lagi memakai cache halaman.)

### Halaman proyek disusun ulang (susunan A) — SELESAI + DEPLOY `9f452723` (2026-12-25)

- Urutan `/projects/[id]`: banner → pengantar + tombol → **galeri besar** → narasi + fakta lengket → Sorotan → proyek berikutnya. Menggantikan tabel ringkas di bagian berikut. Detail: `docs/DESIGN.md`.
- `ProjectDetail.astro` dipecah: `ProjectGallery.astro` (slider + skrip lightbox) dan `ProjectFacts.astro` (Peran, Stack, tautan). `groupLinks()` tetap dipakai.
- Tombol kedua muncul otomatis bila ada tautan kelompok Aplikasi & API yang labelnya bukan API/server/service/gateway (SELA: "Coba versi Web"). Label dan urutan di admin tidak diubah.
- `global.css`: `.gallery` (container query), `.full-band`, `--gallery-card-h` 24rem/34rem. Angka ini juga dipakai `sizes` di `ProjectGallery.astro`; ubah bersamaan.
- Dicek di dev: 390, 768, 1366, 1440, 1536 px pada SELA, ARTA, Gaspol Steam, Nourishify, GIS Sentry, Khatsphere, Smile Fest, Bakerman; slider, lightbox, papan ketik. Lighthouse belum diukur ulang.
- **Deploy:** `946104a5-97bf-49b6-af8f-1087df113191` (commit `fc6e5ea`), lalu `9f452723-f349-440c-b29e-d93a8573c19b` (galeri satu gambar tanpa panah dan garis progres, mis. BIMS Barber); rollback `ae3c5753-2cf1-4e82-9465-3d9efd4bb104`. Live: 20 halaman proyek + `/`, `/about`, `/projects` 200.

### Header halaman proyek ditata ulang — SELESAI + DEPLOY `ae3c5753` (2026-12-25)

- `ProjectDetail.astro`: bagian di bawah banner memakai grid yang sama dengan narasi (label kolom 1–3, isi mulai kolom 5). Judul + tombol di kiri, deskripsi di kanan, lalu tabel ringkas bergaris: Peran, Stack, dan tautan per kelompok. Menggantikan tata letak 7/12 + baris tautan 4 kolom dari 2026-12-06 di bawah.
- `src/lib/project-links.ts` (baru): `groupLinks()` mengelompokkan tautan dari **label** (Dokumentasi dicek lebih dulu, lalu Kode, lalu Aplikasi & API; sisanya Lainnya). Tanpa perubahan skema atau admin; label yang tidak dikenal jatuh ke Lainnya.
- Dicek di dev: 390, 768, 1024, 1440, 1536 px; SELA (9 tautan lain), Smile Fest, Gaspol Steam (tanpa banner), ARTA (tanpa tautan).
- **Deploy:** `ae3c5753-2cf1-4e82-9465-3d9efd4bb104` (commit `c1a4fb0`); rollback `4ba4f08b-7a9b-4e14-919d-0c202dcc5ab9`. Live: 20 halaman proyek + `/`, `/about`, `/projects` 200, semua memakai header baru. Lighthouse belum diukur ulang.

### Header halaman proyek — SELESAI + DEPLOY (2026-12-06)

- `/projects/[id]`: deskripsi mengisi kolom 7/12 di samping Peran/Stack; tautan pindah dari meta plate ke **baris selebar halaman** — tautan pertama (urutan di admin) jadi tombol `signal-strong`, sisanya daftar ringkas (4 kolom di ≥1024px bila lebih dari 6). Di ponsel urutannya judul/deskripsi → tautan → Peran/Stack.
- **Banner selalu horizontal 16:9:** cover → gambar galeri landscape pertama (tidak diulang di slider) → tanpa banner.
- Diukur di dev: di 1219×755 banner naik dari 645 px ke 528 px; di 390×844 sembilan tautan SELA muat di layar pertama dengan target 44 px; tanpa horizontal overflow.
- Cover per 2026-12-06: 6 dari 12 halaman proyek yang dicek punya cover (SELA, GIS Sentry, Aletheia, Jymz, Nourishify, Vessel); Bakerman, Neuroplastisism, Open House, Smile Fest, Zledger memakai screenshot galeri; Khatsphere tanpa gambar. Angka “0/13” di bagian lain sudah usang. **Digantikan 2026-12-06:** query baca-saja ke DB menunjukkan 18 project, semuanya punya `cover_image_id` yang valid (termasuk Khatsphere); catatan 6-dari-12 di atas adalah hasil pengecekan halaman saat itu.
- `/preview/portfolio/[slug]` kini memakai komponen yang sama (Fase 2, deploy `0d72a706`); Lighthouse belum diulang.
- **Deskripsi ganda diperbaiki (deploy `15338db6`, 2026-12-06):** Khatsphere, Nourishify, dan Smile Fest menampilkan `description` dua kali karena `longDescription` kosong jatuh ke `description`. Sekarang tanpa `longDescription` tidak ada bagian narasi, dan header tanpa banner tidak lagi menggambar garis ganda. Dicek di dev pada 12 halaman proyek.
- **Deploy:** `132824e1-edc6-4324-a502-5e04af968bb4` (100% traffic, commit `c4724dd`). Live diverifikasi: 12 halaman proyek di sitemap 200 (6 banner cover, 5 dari galeri, Khatsphere tanpa banner), slug tidak ada 404, canonical ke apex, lightbox Bakerman membuka gambar yang benar tanpa error console.

### Hero Abstract + navbar gate — SELESAI + DEPLOY (2026-11-21)

- Homepage hero diganti total; **section di bawah hero tidak diubah** (spec strip, Featured Projects, Tech Stack, GitHub).
- Komponen baru: `src/components/HeroAbstract.astro` — poster gelap full-bleed, `Software Engineer` sebagai **h1 besar dua baris**, `Keep it simple, make it scale.` sebagai **subtext kecil memakai Public Sans (tanpa serif)**, **foto cutout di tengah**, app **GIS Sentry** di kanan (top 30%, sejajar mulut). Copy desktop `top: 35%` (setara bahu); **tanpa CTA, tanpa stiker, label app dihapus**. Marquee memakai pemisah **diamond persegi** dan memuat **AI APPLICATION ENGINEER**.
- Aset: `public/images/ridwan-cutout.webp` (123 KB) + PNG fallback. Font Instrument Serif **tidak dipakai lagi**—preload dan `@font-face` sudah dihapus; subtext memakai Public Sans.
- **Tidak ada top navbar di hero.** Navbar lama (kotak rounded) tetap dipakai, tapi digate: muncul setelah **70% tinggi `#hero`** discroll. `Layout` menerima `gateNav` + `bareHero`; `main` homepage `pt-0`; `Navbar` memakai `data-nav-gate` + CSS gate di `global.css` + logika `syncNav()`.
- Hero memakai `width: 100vw` + margin full-bleed. Di **tablet/mobile (≤980px)** hero `100svh`: portrait mengisi row `1fr` dengan `object-fit: cover`; app berada di **grid cell yang sama** dengan portrait, menempel **kanan-bawah**; copy di dasar. Tidak ada section kedua di layar pertama. ≤640 app `150px` dengan margin 8px. **≤640px marquee bawah disembunyikan**; copy memakai `padding: 12px 0 max(40px, env(safe-area-inset-bottom))` dan jarak tagline 20px supaya `Software Engineer` + `Keep it simple, make it scale.` punya ruang napas dan tidak menempel ke tepi bawah. Jangan mengembalikan app ke baris penuh atau `space-between`—itu membuat void besar/hero panjang.
- App window dinaikkan ke `top: 30%` (sejajar mulut); sphere hitam dan badge teks lingkaran dihapus; brand/tahun statis di atas hero dihapus; label lime `GIS SENTRY / LIVE` dihapus (chrome app tetap).
- **Spotlight foto (2026-11-22):** foto asli tampil penuh dan berwarna sejak awal; saat kursor menyorot area foto di desktop, **blob mask lembut** (tidak bulat keras, `public/images/reveal-blob.png`) mengikuti pointer dan membuka easter egg **Rengoku** (`public/images/rengoku.webp`, full-body dan sudah disejajarkan 1:1 dengan foto). Quote Inggris+Jepang (A/B/C) tampil di **kolom kiri bawah** (area hitam, bawah tagline) lewat shuffle bag setelah dwell 160ms; SFX Mixkit `public/audio/fire-whoosh.mp3` default **OFF**, toggle `SFX OFF/ON` di kanan-atas portrait, cooldown 1.2s. Tanpa JS/touch/≤980px/`prefers-reduced-motion` → hanya foto asli. Detail di `docs/DESIGN.md` §0.2.
- **Deploy spotlight:** `edaa1fae-0d3e-4dce-a21a-10b0e9458a8a` (2026-11-23, 100% traffic) — marker lime di kiri baris Jepang, hint `Sorot untuk Rengoku` dihapus, gutter mobile ink memakai `--hero-bottom-gap` agar sejajar margin/shadow, grid digeser `-1px`, hero ≤980px `100dvh` (fallback `100svh`). Live verified `x-cache=MISS`; pada scroll 600px, gutter kanan di samping margin hero = `#080907`, lalu cream di spec strip; asset Rengoku/mask/audio 200. Dev server sudah dihentikan.
- **Deploy mobile marquee (2026-11-25):** `33faa70d-befb-4f38-83ed-490943613197` (100% traffic) — ≤640px marquee bawah `display:none`; copy `padding: 12px 0 max(40px, env(safe-area-inset-bottom))` + jarak tagline 20px; desktop/tablet 641px+ tidak berubah. Live verified CSS `_astro/index.CHIZB3R1.css`, viewport 360×800: marquee `display:none`, copy `617–800`, headline `630–717`, tagline `737–760` (bottom padding 40px), app `190–340`; `pnpm typecheck` + `pnpm build` hijau. Dev server sudah dihentikan.
- `astro.config.mjs`: Vite `server.watch.ignored` untuk `.taste-skill/**` dan `mockups/shots/**` (mencegah EBUSY/“No Astro CSS” saat screenshot tool menulis profile Chrome di repo).
- Verifikasi: `pnpm typecheck` dan `pnpm build` hijau; gate diuji (atas: hidden/inert, >70%: visible); 1440/390 dicek.
- **Deploy:** `a46f210e-7999-49b8-8f3c-da585847e9b9` (2026-11-21, 100% traffic). Live verified `x-cache=MISS`, `newHero=True`, `oldHero=False`, `appTag=False`, `sticker=False`, `CTA=False`; mobile 360×800: portrait `0–614`, app `482–604`, copy `614–744`, marquee `744–800`, tidak ada section kedua. Dev server lokal dimatikan setelah deploy.

### Fase A revamp — SELESAI (2026-11-15)
- Font self-host: Bricolage Grotesque (display) + Public Sans (UI) + JetBrains Mono, 3 file WOFF2 (~97 KB), preload.
- Palet baru: mineral `#E4E6E1`, tinta `#111110`, aksen verdigris `#2C6558`.
- Material Symbols dihapus dari public → `src/components/Icon.astro` (inline SVG, `aria-hidden`).
- Reveal progressive (tanpa JS tetap terlihat), `prefers-reduced-motion` untuk reveal/hero/spec-cell.
- `lang="id"`, skip-link, `:focus-visible` global, meta description + OG/Twitter + canonical.
- Mono 8–10px → 12px, `text-justify` dihapus, kicker di atas heading dihapus.
- Hasil: Lighthouse **100 a11y / 100 BP / 100 SEO** di `/`, `/about`, `/projects`, `/projects/[slug]`, `/admin/login`; `impeccable detect` homepage = **0 anti-pattern**.

### Fase B revamp — SELESAI (2026-11-16)
- Hero asimetris 7/5 + strip spesifikasi (Fokus / Sejak / Stack / Kontak); StatBar count-up dihapus.
- `/projects` carousel → **ProjectLedger**: 13 baris berindeks (01–13). Thumbnail ditambahkan pada polish pass.
- Homepage featured → 3 baris ledger (tanpa indeks).
- Globe: `three` dipindah ke `src/scripts/hero-globe.ts`, **dynamic import** hanya ≥1024px setelah idle. Di <1024 canvas `display:none`; texture 420 KB + 139 KB JS tidak lagi diunduh mobile.
- `ClientRouter` + `view-transition-name` `project-<slug>` di judul (ledger → detail); navbar `transition:persist`. **Kemudian dilepas** (lihat F1/MPA) karena view transition abort di mobile.
- Browser surfaces: scrollbar, caret, selection, tabular numerals.
- Komponen dihapus: `ProjectCard.astro`, `StatBar.astro`; CSS carousel dihapus dari `global.css`.
- `impeccable detect`: homepage 0, `/about` 0, `/projects` 0 (sisa 3 advisory nomor proses di HowIBuild).

### Fase C revamp — SELESAI (2026-11-16)
- Detail proyek jadi case study: h1 + **meta plate** (Peran / Stack / Tautan) menggantikan eyebrow + chip tengah + tombol tengah.
- Narasi dari `longDescription` dengan penanda `## Heading` (parser di halaman). Tanpa `##` tetap tampil sebagai "Ringkasan".
- `highlights` dirender sebagai **Hasil** (daftar bergaris), bukan checklist ikon.
- Galeri: slider → **grid 6 gambar** + tombol "Lihat semua N gambar" (lightbox membaca JSON `#gallery-data`, 20 gambar tetap bisa dinavigasi).
- Gambar galeri: `srcset` `w_480/800/1600` + `sizes` (tile 30vw, mobile 46vw). Lightbox pakai `w_1600`.
- Cover: 16/9 lebar (`md:-mx-6 lg:-mx-12`), **hanya jika `coverImage` ada**.
- **Next project** di akhir halaman.
- `line-length` diperbaiki (sekarang `max-w-[60ch]`; `68ch` masih menghasilkan ~89 karakter per baris di Public Sans), `edge-flush-cards` & eyebrow hilang.
- Debt: `/preview/portfolio/[slug]` belum ikut layout baru; ekstrak komponen bersama saat menyentuh preview.

### Fase D revamp — SELESAI (2026-11-16)
- **404** khusus: `src/pages/404.astro` (SSR, `noindex`, tautan beranda + arsip).
- **OG image**: `scripts/generate-og.mjs` → `public/og.svg` + `public/og.png` (1200×630, 29 KB). Halaman utama memakai `/og.png`; halaman proyek memakai `ogImage` Cloudinary (`c_fill,w_1200,h_630,g_auto`) dari cover → gambar galeri pertama.
- **JSON-LD** `Person` di homepage (name, jobTitle, sameAs, email).
- **Hover preview ledger** (desktop, `(hover:hover) and (pointer:fine)`): gambar `w_480` mengikuti kursor, `pointer-events-none`, tanpa impact mobile.
- **Skill proyek**: `.opencode/skills/portfolio-design/SKILL.md` — token, larangan, struktur, checklist. Aktif otomatis untuk sesi agent berikutnya.
- Catatan: cover tetap 0/13, jadi 7 project belum punya preview/OG image sampai cover diisi. Sejak F3, project tanpa gambar memakai OG default `/og.png`.

### Palette "Cold Steel" — putih/tinta + orange — SELESAI (2026-11-17)
- Branch `design/olive-orange-pilot` di-merge fast-forward ke `main`, push, dan deploy ke Worker versi `a495ad28-0ea5-4f36-9ae4-774f9b6f397d`.
- Riwayat: pilot v1 (kertas olive tint) dan v2 (olive `#35421C`) ditolak. **Olive dihapus** karena sulit ditempatkan — tidak cukup netral untuk struktur, tidak cukup kuat sebagai aksen.
- **Final**: latar `#F8F7F4`, ink `#14160F`, muted `#5A5E4E`, surface `#F1F2EC`, rule `#D5D8CD`/`#BFC4B4`. `accent` = ink (struktur netral). Orange vivid `#D9480F` (border/ikon/teks besar), burnt `#C2410C` (teks kecil + fill CTA), hover `#9A3309`.
- Diterapkan: `global.css` (token, focus ring, selection, caret, nav progress), Navbar (underline aktif, CTA Hire Me pakai `signal-strong`), hero (titik orange pada h1), link section, panah ledger saat hover, globe dinetralkan (tanpa tint olive).
- `FloatingNav` dilepas dari homepage: dot-nya menimpa panah ledger di layar <768px. Komponen tetap ada di repo.
- Ledger: kotak thumbnail kosong tidak lagi digambar (hanya border kalau ada `previewImage`).
- Baris narasi case study `max-w-68ch` → `60ch`; 68ch terbukti menghasilkan ~89 karakter per baris.
- `impeccable detect`: 0 anti-pattern di `/`, `/projects`, `/about`, `/projects/zledger` (desktop 1280 dan mobile 390), sisa 3 advisory nomor HowIBuild.
- Kontras: ink 17.0:1, muted 6.2:1, `signal-strong` 4.83:1, putih di `signal-strong` 5.18:1. `signal` vivid 4.01:1 → hanya non-teks/teks besar.
- Readability: nomor menu mobile (`01 //`, `02 //`, `03 //`) tidak lagi memakai `opacity-60`; sebelumnya efektif ~2.7:1, sekarang 6.2:1.
- Belum: cover 0/13, rewrite `/about`, diagram per project.

### Landing cleanup — SELESAI (2026-11-17)
- Globe: shader atmosphere (glow aditif) dan CSS mask fade dihapus. Globe sekarang solid, berhenti tepat di garis atas spec strip; tidak ada kabut putih.
- Tech Stack: pill `Badge` diganti **ikon brand Simple Icons + label 12px**; setiap kategori punya marker orange 6px. Ikon konsep non-brand memakai garis (network/link/queue/spark/tool/code).
- Current Focus ("Finz app" + deskripsi) dan HowIBuild ("Dari ide ke produksi" + Spec/Design/Build/Konteks) dihapus dari homepage. Spec strip kini 3 sel: Sejak / Stack / Kontak.
- Footer: ikon LinkedIn / GitHub / Instagram 14px di kiri teks.
- Komponen `HowIBuild.astro`, `Badge` (masih dipakai preview), dan data `howIBuild`/`currentFocus` tetap ada di repo/DB tetapi tidak dirender di homepage.
- Deploy: `04eb37ff-cea8-48f5-bcde-d33be62ff90d` (2026-11-17).

### GitHub activity heatmap — SELESAI (2026-11-17)
- Section `GitHub` di homepage, setelah Tech Stack.
- Sumber: `https://github.com/users/ridwanafazn/contributions` — halaman publik, **tanpa token/secret**. Parser mengambil `data-date`/`data-level` + total “N contributions in the last year”.
- Cache 6 jam di `caches.default` (key sintetis) + memori untuk dev. Fetch timeout 2.5 dtk. Fetch/parse gagal → section tidak dirender, halaman tetap 200.
- UI: heatmap 5 langkah (`outline` → `on-background`) + orange `signal` hanya level tertinggi; total 12 bulan dalam mono 12px; link GitHub. Mobile: scroll horizontal, mulai dari minggu terbaru (`direction: rtl`), hint “Geser”.
- Kalau markup GitHub berubah: ganti ke GraphQL + PAT read-only `GITHUB_TOKEN`; fallback saat ini hanya menyembunyikan section.
- Deploy: `162f3202-f65e-4d12-a230-27f980557140` (2026-11-17). Judul section `GitHub`; link kanan `@ridwanafazn`; legenda hanya 5 kotak (tanpa label Sedikit/Banyak). Verifikasi live: 407 kontribusi, 368 `<rect>`, 6 sel orange.

### Tech Stack 5 kategori — SELESAI (2026-11-18)
- Data `skills.categories` di Neon diganti 5 kategori: **Language** (10), **Backend** (8), **Frontend** (7), **Cloud and Infrastructure** (7), **Architecture and Integrations** (8). `_key` lama dari Sanity tidak dipertahankan.
- Homepage: **Language** memakai `md:col-span-2` (baris penuh 2 kolom) dengan 6 item di `md:grid-cols-3 lg:grid-cols-6`; empat kategori lain tetap 2×2 dengan pembatas vertikal dan stagger reveal. Hero spec strip **Based in / Bandung, Indonesia · Fokus: FE · BE · AI · Mobile · Kontak**.
- `BrandIcon` diperluas 19 brand Simple Icons (JavaScript, TypeScript, PHP, Dart, Kotlin, Express, NestJS, Gin, FastAPI, Spring Boot, Actix, .NET, Alpine.js, Flutter, AWS, Cloudflare, Supabase, Neon, Cloudinary). Ikon konsep (SQL, REST, gRPC, WebSocket, RAG, CAG, KAG, Recommendation System, CNN) tetap garis generik; `gRPC` tidak ada di Simple Icons.
- `db/seed.ts` disamakan dengan data live agar instalasi baru tidak mengembalikan stack lama.
- Deploy: `b55d48d0-6767-491f-a55a-814b648ae44a` (2026-11-18). Verifikasi live: 5 kategori tampil, `Language` `md:col-span-2`, spec strip hero `FE·BE·AI·Mobile`.

### Polish footer — SELESAI (2026-11-16)
- “Built with Astro” disembunyikan di `max-width: 767px` (`hidden md:inline`), sehingga baris copyright di mobile tetap satu baris. Di desktop teks tetap tampil.

### Polish ledger — SELESAI (2026-11-16)
- Kolom stack di `/projects` dibatasi **2 item pertama + `+N`** (sebelumnya 3 item lalu terpotong “…”). Lebar kolom stack 13rem → 14rem; `+N` tidak ikut terpotong (`shrink-0`), nama item di-truncate hanya bila benar-benar panjang.
- `title` berisi daftar stack lengkap untuk hover; halaman detail tetap menampilkan seluruh stack.

### Perbaikan login “Invalid origin” — SELESAI (2026-11-16)
- **Gejala**: login admin gagal dengan `Invalid origin` meski URL `https://ridwanafazn.my.id`. Request **tanpa cookie** lolos (origin check dilewati), request **dengan cookie** (sesi lama) ditolak.
- **Akar masalah**: `BETTER_AUTH_URL` dan `AUTH_TRUSTED_ORIGINS` dideklarasikan `astro:env` server dengan `access: 'public'`. Astro **meng-inline nilai build-time**; karena build memakai `.env.local`, Worker produksi berisi `http://localhost:4321` dan `http://192.168.100.12:4321`, bukan domain apex.
- **Perbaikan**: kedua variabel diubah ke `access: 'secret'` (dibaca runtime dari Worker env). Chunk `auth_*.mjs` tidak lagi memuat `localhost`; produksi memakai `wrangler.jsonc` vars.
- **Verifikasi**: dengan cookie + `Origin: https://ridwanafazn.my.id` → `401 Invalid email or password` (bukan 403 origin); `Origin: https://evil.example` → `403 Invalid origin`. Cookie lama pengguna tidak perlu dihapus; login ulang berhasil.

### Hardening F5 — SELESAI (2026-11-16)
- **Security headers** di semua response (middleware): `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geolocation/payment/usb off), `X-Frame-Options: DENY`.
- **CSP moderat**: `default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `base-uri/form-action 'self'`, `script-src 'self' 'unsafe-inline'` + `static.cloudflareinsights.com` (Web Analytics zona aktif), `img-src` Cloudinary, `connect-src` Cloudinary upload + `cloudflareinsights.com`, `upgrade-insecure-requests` hanya di HTTPS. Tidak ada iframe/object.
- **HSTS**: `Strict-Transport-Security: max-age=15552000` (180 hari), tanpa `includeSubDomains`/`preload`, hanya dikirim lewat HTTPS.
- **Cache privat**: `/admin`, `/preview`, `/api` → `Cache-Control: no-store` + `Pragma: no-cache`.
- **Rate limit login**: binding Workers `LOGIN_RATE_LIMIT` (10 permintaan / 60 dtk per IP) untuk `POST /api/auth/sign-in/email` dan `/sign-up/email`; respons 429 JSON + `Retry-After: 60`. Fail-open bila binding error agar admin tidak terkunci.
- **Better Auth IP**: `advanced.ipAddress.ipAddressHeaders = ['cf-connecting-ip','x-forwarded-for']` — sebelumnya rate limit internal memakai satu bucket global (bisa mengunci semua user).
- **Dev detection diperbaiki**: `import.meta.env.DEV` ternyata `false` di dev Cloudflare (karena `NODE_ENV=production` dari `wrangler.jsonc`), sehingga bypass `?v=` tidak pernah aktif. Sekarang memakai `MODE === 'development'`; `?v=` kembali `x-cache: BYPASS`.
- **workers.dev** tetap dipertahankan sebagai fallback (tidak di-disable).
- Verifikasi lokal: CSP tanpa pelanggaran di `/`, `/projects/zledger`, `/admin/login`; login ke-11 dalam 60 dtk → 429 pesan Indonesia; header HSTS tidak muncul di HTTP dev.
- Verifikasi produksi: semua header tampil di `/` dan 404 (`Strict-Transport-Security`, `Content-Security-Policy`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `X-Frame-Options`); `/admin/login` → `Cache-Control: no-store` + `Pragma: no-cache`; beacon `static.cloudflareinsights.com` dimuat tanpa error console; `?v=` di produksi tetap diabaikan (`x-cache: HIT`); Lighthouse 100/100/100 di `/`, `/projects`, `/projects/zledger`.
- Binding `LOGIN_RATE_LIMIT` terkonfirmasi saat deploy (`env.LOGIN_RATE_LIMIT (10 requests/60s)`). Rate limit **tidak** diuji dengan 11 request di produksi agar IP admin tidak terkunci 60 dtk; perilaku identik sudah diuji di dev dengan binding yang sama.

### Hardening F4 — SELESAI (2026-11-16)
- **Canonical hanya untuk halaman indexable.** `Layout` tidak lagi merender `<link rel="canonical">` saat `noindex` (404, 404 project, 500, preview). `og:url` tetap memakai URL halaman.
- **Halaman 500 khusus** (`src/pages/500.astro`, `noindex`): error SSR/DB menampilkan pesan yang bisa dibaca, bukan halaman default Astro.
- **Data kosong tidak 500**: `getAllProjects`/`getSkills`/`getActivities` mengembalikan `[]`; `getTopProjects` jatuh ke 3 project teratas bila belum ada yang featured.
- **404 vs 500 dipisah**: `getProjectById` mengembalikan `null` untuk slug tidak ada (→ 404); error DB tetap dilempar (→ 500), tidak lagi disamarkan menjadi 404.
- **Empty state** di `/projects`, featured homepage, Tech Stack, dan Volunteering.
- **Sitemap tahan gangguan**: bila DB gagal, sitemap tetap mengirim 3 URL statis (bukan 500) dan nilai `<loc>` di-escape XML.
- **Stack hero tetap editorial** (`FE·BE·Cloud·Mobile·AI·ML`) sesuai keputusan desain; yang data-driven adalah section Tech Stack dan stack per project.

### Perbaikan Browser Cache TTL — SELESAI (2026-11-16)
- Zona Cloudflare `ridwanafazn.my.id`: `browser_cache_ttl` `14400` → **`0`** (“Respect Existing Headers”), diubah via API (bukan dashboard). Ini satu-satunya perubahan yang tidak lewat deploy Worker.
- Efek: response HTML `CF-Cache-Status: HIT` kini `Cache-Control: public, max-age=60, s-maxage=60, stale-while-revalidate=300` (sebelumnya `max-age=14400`). Edge tetap 60 dtk; aset `/_astro/*` tetap `max-age=31536000, immutable`; font tetap `max-age=0, must-revalidate` (tidak berubah).
- Cache HTML di-purge sekali (17 URL) agar header baru langsung terpakai.
- Batasan: browser yang sudah menyimpan HTML 4 jam sebelum perubahan tidak bisa dipaksa update — purge Cloudflare tidak menyentuh cache browser. Kunjungan baru/hard refresh langsung mendapat 60 dtk.

### Hardening F3 — SELESAI (2026-11-16)
- **Globe tanpa WebGL**: cek konteks dulu (`webgl2`/`webgl`); kalau tidak ada, renderer gagal dibuat, tekstur gagal dimuat, atau konteks hilang (`webglcontextlost`), wrap diberi `data-failed` (CSS `display:none`) dan loop render dihentikan. Tidak ada error/unhandled rejection di halaman.
- **`prefers-reduced-motion`**: rotasi otomatis globe **berhenti total** (sebelumnya hanya diperlambat 3×). Globe tetap bisa diputar manual; perubahan pref OS ditangani lewat listener `change`.
- **Render dijeda** saat tab tidak terlihat (`document.hidden`) atau globe di luar viewport.
- **OG image selalu ada**: `Layout` memakai `/og.png` (1200×630) sebagai default. 7 project tanpa cover & galeri (`sela`, `arta`, `vessel`, `orchestrix`, `zenithxzn`, `maqdis-travel`, `nourishify`) kini tetap punya kartu share; `og:image:alt` diisi judul.
- **Lightbox bersih**: overlay tidak dirender sama sekali jika project tidak punya gambar (`#lightbox` absen, tidak ada dialog kosong / `src` undefined). Project bergambar tetap memakai focus trap + `inert`.
- **Catatan**: cover tetap 0/13, jadi 7 project tetap tanpa thumbnail ledger/lead image — hanya kartu share-nya yang kini jatuh ke `/og.png`.

### Hardening F1 + F2 — SELESAI (2026-11-16)
- **Trailing slash** → 301 ke URL tanpa slash (middleware), supaya canonical & cache konsisten.
- **`?v=` bypass hanya di dev** (`import.meta.env.DEV`); produksi tidak bisa dipaksa origin render.
- **Nav tanpa JavaScript**: `<noscript>` berisi link Home/About/Projects/Email (mobile), dan hamburger disembunyikan saat `html:not(.js)`.
- **Focus management**: menu & lightbox memindahkan fokus saat dibuka, mengunci Tab, mengembalikan fokus saat ditutup, dan memakai `inert` pada konten di belakang overlay.
- **bfcache**: `pageshow` (persisted) menutup menu dan melepas scroll lock.
- **Cache-Control** kini menyertakan `max-age=60`. Cloudflare zone dulu menimpanya jadi 4 jam; **sudah diperbaiki** dengan `browser_cache_ttl: 0` (lihat gotcha 29).
- **Bersih-bersih sisa ClientRouter**: atribut `transition:name` di ledger/detail dihapus, style `view-transition` tidak lagi dirender. `theme-color` diperbaiki ke `#E4E6E1`.

### Polish pass — material visual (2026-11-16)
Memakai aset yang sudah ada (54 gambar galeri), tanpa isian baru:
- **Lead image** di halaman proyek: `coverImage ?? gallery[0]` (16/9, `fetchpriority=high`). Galeri grid otomatis mulai dari gambar ke-2 agar tidak duplikat.
- **Evidence band** di homepage: 3 screenshot asli (satu per featured project, ambil gambar ke-5 agar bukan halaman login) + caption + tautan. Full-bleed di mobile.
- **Thumbnail ledger**: 56×36 untuk 6 project yang punya gambar; 7 sisanya dapat slot kosong bergaris (konsisten). Row turun dari 72px → 65px.
- Hasil: 3 halaman tetap 100/100/100; `impeccable detect` 0 temuan.
- **Revisi galeri (2026-11-16):** grid 6 + "lihat semua" diganti **slider Play Store**: `scroll-snap x mandatory`, `scroll-snap-stop: always`, item terakhir `snap-align: end`, `overscroll-behavior-x: contain`. Tombol prev/next disabled di ujung, progress bar tipis, panah keyboard. Lightbox tetap; slide pertama membuka indeks 2 (lead image = indeks 1, tidak diduplikasi).
- **Rasio asli galeri (2026-11-22):** kartu tidak lagi `aspect-[16/10] object-cover` (screenshot portrait terpotong ±70%). Sekarang tinggi kartu seragam (`--gallery-card-h`), lebar mengikuti rasio asli gambar, jadi tidak ada crop. Karena lebar kartu tidak sama, `step()` slider menghitung offset tiap kartu (bukan lebar kartu pertama) agar prev/next tetap berhenti tepat di kartu berikutnya. Berlaku di `/projects/[id]` dan `/preview/portfolio/[slug]`.

---

## 9. TODO / next steps

### UI Refresh M5 — QA & deploy (2026-11-26)
1. ✅ QA 390/768/1440 untuk `/`, `/about`, `/projects`, `/projects/[id]`, 404: tidak ada horizontal overflow, tidak ada broken image, 0 console error.
2. ✅ Mobile menu, admin login, sitemap, redirect `/admin`, print/PDF, reduced-motion.
3. ✅ Lighthouse a11y/BP/SEO 100 (4 halaman publik); performance 0.99, LCP 2.2 s, CLS 0, TBT 0, total 228 KiB.
4. ✅ Hero assets: portrait 720/900 + preload `imagesrcset`; app shot `srcset` + low priority; Rengoku lazy; `reveal-blob.png` desktop-only.
5. ✅ **Deploy production 2026-11-27** — version `d3f644ef-bda9-4195-8ba3-574ede1a7fd2`; live verified (`Based in` / `Bandung, Indonesia`, H1 about, tanpa Acak proyek, spec value 13/15 px, tanpa “5 KATEGORI”, tanpa summary/legend GitHub).

### Go-live domain — SELESAI (2026-11-12)
1. ✅ Zona `ridwanafazn.my.id` aktif di Cloudflare (NS `bart` + `keira`; registrar **idcloudhost**).
2. ✅ Workers Custom Domain: `ridwanafazn.my.id` + `www.ridwanafazn.my.id`.
3. ✅ `public/CNAME` dihapus; custom domain GitHub Pages dilepas (`cname: null`) + workflow deploy di-disable.
4. ✅ `www` → apex 301 (middleware); login admin diverifikasi di domain baru.
5. ⚠️ Sisa: ganti password admin sementara.

### Konten
1. **Cover image**: ✅ terpasang di semua 15 project published (diverifikasi 2026-12-30; dari 20 project hanya `gaspol-steam`, diarsipkan, yang tanpa cover). Project baru: upload via `/admin/assets` atau picker di form, lalu pilih **cover**; dashboard "Perlu perhatian" menandai project yang belum punya.
2. Ganti `ADMIN_PASSWORD` produksi (seed ulang user/account atau update via Better Auth).
3. URL CV diatur di `/admin/profile` → kolom `profile.cv_url`. Satu nilai dipakai tombol Resume desktop dan mobile.

### Engineering (opsional)
1. `pnpm lint` belum bisa jalan: ESLint belum terpasang.
2. Deploy otomatis: secret `CLOUDFLARE_API_TOKEN` belum di-set, deploy masih manual.
3. Halaman Sampah di admin: project terhapus hanya bisa dipulihkan lewat DB setelah toast Urungkan hilang.
4. Urutkan project via keyboard di tabel desktop (sekarang hanya seret).
5. Tag `sanity-era` / `v2.0.0` belum dibuat.
6. PageSpeed mobile + sisa audit aksesibilitas (`span.land-hl`, `dl.land-spec-grid`).
7. Block editor & page builder `/`/`/about`: backlog, saat ini flat fields.

Sudah selesai dan tidak lagi jadi TODO: hapus objek Cloudinary (Fase 2), rate limit login + CSP + HSTS (F5), meta/OG/canonical/JSON-LD/404 (F4 dan Fase D).

---

## 10. Command cheatsheet

```bash
pnpm dev                 # dev (workerd)
pnpm build               # build (butuh DATABASE_URL)
pnpm preview             # preview build
pnpm deploy              # wrangler deploy
pnpm typecheck           # tsc --noEmit
pnpm db:generate         # migrasi SQL
pnpm db:migrate          # apply ke Neon
pnpm db:studio           # drizzle studio
pnpm db:seed             # admin + sample

# Cloudflare
pnpm exec wrangler secret list
pnpm exec wrangler secret bulk .secrets.json
pnpm exec wrangler deployments list
pnpm exec wrangler rollback
pnpm exec wrangler tail
pnpm exec wrangler kv namespace list

# Neon
neon status
neon branches list
neon connection-string --pooled
neon projects list
```

---

### Hero ponsel: "Ridwan" saja — SELESAI + DEPLOY `62c64844` (2026-12-30)

- Di layar ≤767px "Ahmad Fauzan" disembunyikan lewat CSS (tetap ada di HTML) dan huruf "Ridwan" diperbesar. Tablet dan desktop tetap nama lengkap.

### Hero ponsel: nama dan peran saja — SELESAI + DEPLOY `6365f1ed` (2026-12-30)

- Di layar ≤767px `.hero-foot` (Based in, Now, Open to, tombol Projects dan About me) disembunyikan dan nama turun ke 62% tinggi hero. Tablet dan desktop tidak berubah. File: `src/pages/index.astro`.

### Halaman proyek lebih seimbang — SELESAI + DEPLOY `4ea1212f` (2026-12-30)

- `/projects/[id]`: kartu fakta pindah dari kolom kanan ke bawah judul, selebar halaman; tombol utama di kanan judul. Next project jadi satu baris (nama + ikon stack). `Section.astro` dihapus karena tidak dipakai lagi.
- Ajakan kontak "Let's work together" tidak tampil di `/projects`, `/projects/[id]`, 404 proyek, dan preview admin lewat prop `contact={false}` di `Layout`. Baris hak cipta (pintu admin) tetap ada; menu Contact di halaman itu menuju `/#contact`.
- `iconStack()` di `brand.ts` dipakai bersama oleh `ProjectCard` dan Next project.
- Teruji di dev pada 15 proyek yang tampil, lebar 390/768/1440, tanpa isi yang meluber.

### Desain ulang halaman publik "Hitam" — SELESAI + DEPLOY `c8a04007` (2026-12-29)

- Branch `redesign/tenang` (dari `feat/landing-motion`). Semua halaman publik diganti mengikuti arah moslemjawich.vercel.app; admin, API, dan database tidak disentuh. Detail: `docs/DESIGN.md` §0.0.
- File baru: `src/styles/site.css`, `SectionHead.astro`, `PortraitCard.astro`, `Section.astro`, `ProjectCard.astro`, `src/lib/experience.ts`, `public/images/ridwan-batik*.webp`, `public/fonts/{syncopate-*,space-grotesk-*}.woff2`. `Layout` tidak lagi menerima `gateNav`/`bareHero`/`heroPreload`; ada slot `head`. Nama kelompok di `project-links.ts` kini Inggris.
- **Putaran kedua (hari yang sama):** beranda hanya hero + Technologies + GitHub + Contact; About/Projects/Experience di path sendiri. Hero = foto kemeja hitam, berwarna di latar gelap dengan cahaya tipis di belakang badan; selebihnya warna doff tanpa gradient, tanpa splash. Teks ridwanafazn di navbar + favicon R, logo organisasi, narasi terlipat. File baru: `Fold.astro`, `brand.ts`, `src/lib/org-logos.ts`, `public/images/orgs/`.
- **Pintu admin pindah:** tiga klik/ketuk cepat di teks hak cipta footer → `/admin` (tetap wajib login).
- Teruji di hasil build (`astro preview`) dan dev: 320/390/768/1024/1440 (judul terpanjang tidak terpotong), tab + pagination, lightbox, menu ponsel, 404. `100vw` pada hero melebihi area isi ±5px karena scrollbar dan dipotong `overflow-x-hidden` di `body`; jangan pindahkan pemotongan ke `html` (navbar sticky rusak). Belum: Lighthouse/PageSpeed, dan halaman admin di balik login.
- `public/og.png` masih bergaya lama. Angka statistik berlabel "Project" di `/about` dihitung dari proyek published (15 per 2026-12-30), bukan dari angka di `/admin/profile` (13).

### Garis deskripsi `/projects` — SELESAI + DEPLOY `5ecfb93f` (2026-12-27)

- Bingkai di semua halaman publik (deploy `70547212`) dibatalkan pemilik; tampilan kembali seperti commit `5c08146`. Yang tersisa hanya garis atas dan bawah pada deskripsi `/projects` (`PageHeader ruled`).
- Cek lokal saat dev: cache halaman mati di dev, jadi buka URL biasa.

### SEO per proyek + halaman ARTA baru — SELESAI + DEPLOY `f44db898` (2026-12-27)

- `/projects/[id]` kini memakai kolom `seo` di database untuk `<title>`, meta description, gambar share, dan `noindex`; isian kosong jatuh ke judul, deskripsi, dan cover proyek. Proyek dengan `noIndex` tidak ikut `sitemap.xml`. Yang sudah terisi: SELA, ARTA, JYMZ, GIS Sentry, Aletheia. Form admin belum punya isian SEO, jadi nilainya diubah lewat database.
- **ARTA (database produksi, bukan migrasi):** banner dan 13 gambar galeri baru (`arta-v2-*`), teks, 7 sorotan, dua tautan, `seo`, dan stack tanpa Redis. Cadangan: `backups/arta-sebelum-*.json` (lokal). Sumber gambar, teks, dan skrip ada di folder lokal `Git-v4/finance-app/portofolio/`. Semua layar memakai persona fiktif Nadia Larasati, dan kalimat AI-nya contoh.

### zLedger: teks dan gambar Kiosq (2026-12-27)

- **Database produksi, bukan migrasi, tanpa deploy:** record `zledger` ditulis ulang: `description`, `long_description`, 7 `highlights`, `tech_stack`, `seo`, cover, dan galeri 15 gambar berkapsi dan beralt (`zledger-v2-*`, diunggah lewat `/admin/assets`). Tautan "Live App" menjadi "Coba Kiosq". Cadangan: `backups/zledger-sebelum-kiosq-2026-12-27.json` (lokal). Gambar lama masih ada di Cloudinary. Sumber teks dan gambar: `zledger-engine/docs/portfolio/` di repo zLedger.

### SELA: persona Raka Pratama dan teks baru (2026-12-18)

- **Database produksi (langsung, bukan migrasi):** record `sela` ditulis ulang: `description`, `long_description` (Masalah, Solusi, Persona demo, Arsitektur, Angka, Status), 12 `highlights`, `seo`, `cover_image_id` (`sela-v3-cover.png`, 1600×900), `gallery` 13 gambar bercaption dan beralt (11 layar HP Raka Pratama + 2 layar web desktop), tautan "Coba versi web (data uji)" (`https://sela-jurnal.pages.dev`, ikon `globe`) setelah Download APK, dan `Ollama` dihapus dari `tech_stack`. Cadangan keadaan sebelumnya: `backups/sela-sebelum-persona-raka-pratama-2026-12-18.json` (lokal, tidak di-commit).
- **Aset:** 14 gambar diunggah lewat `/admin/assets` dengan nama `sela-v3-*.png` (tag `v3`). Gambar lama tidak dihapus. Sumber dan skrip: repo `sela-mobile`, `assets/portfolio/` (`README.md`, `persona.json`, `v3/sela-page-v3.json`, `v3/sela-narasi-v3.md`).
- **Fakta yang harus tetap benar:** angka evaluasi (Recall@8 0,552→0,832, P95 ~38 ms, faithfulness 0,931, presisi sitasi 0,912, halusinasi 0,06) berasal dari laporan 23 Nov 2026 saat embedding masih Ollama `nomic-embed-text`. Sejak 8 Des 2026 embedding produksi memakai `openai/text-embedding-3-small` lewat OpenRouter dan **belum diukur ulang**; teks halaman menyebut itu. Jangan menulis angka baru tanpa laporan di `sela-server/test/eval/reports/`.
- **Tidak ada deploy:** halaman SSR dengan edge cache 60 dtk, jadi perubahan DB langsung tampil.

## 11. Riwayat singkat keputusan

1. **Astro 7 static + Sanity** → pindah ke **Neon + Cloudinary + Workers**.
2. Auth: Lucia/argon2 **tidak** dipakai → **Better Auth + scrypt**.
3. Deploy: Cloudflare **Pages tidak didukung** adapter v14 → **Workers**.
4. Data: migrasi Sanity → Neon (13 project saat migrasi; 18 per 2026-12-06).
5. Admin panel dibangun bertahap (CRUD → media → galeri → UX).
6. Public pages: static → **SSR + edge cache** agar edit langsung tampil.
7. Sanity dihapus total (deps, studio, kode, script).
8. Deploy ke Workers + 5 secrets + KV SESSION.
9. Domain `ridwanafazn.my.id` live (2026-11-12); `www` → 301 apex di middleware.
10. Agent tooling: skill `impeccable` (skills.sh) dipasang di `.opencode/` (2026-11-15).

Detail kronologis: `docs/MIGRATION_LOG.md`.
