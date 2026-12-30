# AGENTS.md — Instruksi untuk AI Agent (OpenCode / Cursor / Claude Code)

> **Tujuan**: konteks permanen agar agent baru bisa direct lanjut.
> **Detail state terbaru ada di [`docs/HANDOFF.md`](HANDOFF.md)** — baca itu dulu.

---

## 1. Project Identity

| Field | Value |
|---|---|
| **Name** | `portofx-v2` — Personal Portfolio |
| **Owner** | Ridwan Afazn (`ridwanafazn`) |
| **Repo** | `github.com/ridwanafazn/portofx-v2` |
| **Branch aktif** | `main` di GitHub (`redesign/tenang` digabung 2026-12-29); `main` lokal riwayat lama, jangan di-push |
| **Stack** | **Astro 7.4.5** (SSR + edge cache) · **Neon Postgres** · **Drizzle ORM 0.45.4** · **Better Auth 1.7.20** · **Cloudinary** · **Cloudflare Workers 14.4.7** · **Preact 10.28** (island React Bits, desktop-only) |
| **Status** | Migrasi Sanity selesai, admin panel + galeri jalan, deploy Workers jalan, **custom domain `ridwanafazn.my.id` live**. Desain publik **"Hitam"** (live sejak 2026-12-29, `docs/DESIGN.md` §0.0). Data per 2026-12-30: **20 project**: 15 `published` (Professional 4 · Client 3 · Exploration 6 · College 2; semua punya cover) dan 5 `archived` (`gaspol-steam` tanpa cover, `nourishify`, `bakerman`, `orchestrix`, `zenithxzn`), 185 asset aktif. Admin UX Fase 1–3 live (deploy `0d72a706`). Versi produksi terbaru: lihat HANDOFF §2 |

---

## 2. Arsitektur

```
Cloudflare Workers (portofx-v2)
├─ Public  : /, /about, /projects, /projects/[slug] → SSR + cache 60s
├─ Admin   : /admin/* (guard Better Auth) + /admin/api/*
├─ Preview : /preview/portfolio/[slug]
├─ Auth    : /api/auth/*
├─ SEO     : /sitemap.xml (SSR + cache 60s), /robots.txt
├─ Neon Postgres (Drizzle HTTP)
└─ Cloudinary (signed upload + transform)
```

- Public **SSR** (bukan static) supaya edit admin langsung tampil (cache ≤60 dtk).
- Cache pakai `caches.default` di `src/middleware.ts`, header `max-age=60, s-maxage=60, stale-while-revalidate=300`.
- Admin/preview selalu SSR (`export const prerender = false`) dan wajib login (guard `src/middleware.ts`).
- Cache: `x-cache: HIT|MISS|BYPASS`; **dev selalu bypass, tanpa `?v=`** (`import.meta.env.MODE === 'development'`, lihat gotcha 23). Produksi mengabaikannya.
- URL dengan trailing slash di-301-kan ke tanpa slash (menjaga canonical & cache key tetap satu).

---

## 3. Konvensi wajib

### Code
- TypeScript strict, ESM, path alias `@/*`, `@db/*`, `@lib/*`
- Zod 4 untuk validasi
- **Jangan** pakai `output: 'hybrid'` (dihapus Astro 7)
- **Jangan** pakai Lucia/argon2 (deprecated / tidak jalan di Workers)
- **Jangan** pakai `wrangler pages deploy` (Pages tidak didukung adapter v14)
- **Jangan** taruh secrets di `wrangler.jsonc` vars → `wrangler secret put/bulk`
- **Jangan** hapus `optimizeDeps.exclude: ['better-auth','@neondatabase/serverless','drizzle-orm']`

### Database
- Migrasi versioned: `db:generate` → commit SQL → `db:migrate`
- `snake_case` kolom, soft delete (`deleted_at`), audit (`created_at`,`updated_at`)
- `DATABASE_URL` pooled = runtime; `DATABASE_URL_UNPOOLED` = migrasi

### Git
- Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `migrate:`)
- Branch aktif `main`; kerja fitur pakai branch baru + PR sebelum merge

### Dokumentasi (wajib, bukan opsional)
Setiap perubahan kode **harus** memperbarui `.md` terkait **di commit yang sama**. Jangan menunda ke commit `docs:` terpisah kecuali darurat.

| Perubahan | Dokumen yang wajib diperbarui |
|---|---|
| Schema / migrasi DB | `docs/ERD.md`, `docs/TRD.md`, `docs/HANDOFF.md` |
| API / admin flow | `docs/TRD.md`, `docs/AGENTS.md` (gotchas) |
| UI, token, komponen, motion | `docs/DESIGN.md` |
| Routing / middleware / cache | `docs/AGENTS.md` (§2), `docs/HANDOFF.md`, `docs/RUNBOOK.md` |
| Env / secret / deploy | `docs/ENV.md`, `docs/RUNBOOK.md`, `docs/HANDOFF.md` |
| Versi deploy | `docs/HANDOFF.md` (§2, Version ID) |
| Keputusan arsitektur | `docs/ADR/` |
| Riwayat migrasi | `docs/MIGRATION_LOG.md` |

Checklist sebelum commit: `grep` istilah yang berubah di `docs/` + `AGENTS.md` + `README.md`, pastikan tidak ada klaim lama yang tertinggal.

---

## 4. Struktur file (ringkas)

```
db/schema/{enums,auth,portfolio,content,index}.ts
db/client.ts        # dipakai script; load .env.local
db/seed.ts          # admin + credential (hashPassword)
src/lib/{db,auth,content,queries,cloudinary}.ts
src/lib/validation/*
src/middleware.ts   # admin guard + public cache + security headers + rate limit
src/layouts/{Layout,AuthLayout,AdminLayout}.astro
src/components/ProjectLedger.astro   # daftar proyek + thumbnail + hover preview
src/components/Icon.astro            # inline SVG
src/components/HeroGlobe.astro       # globe (≥1024px, dynamic import)
src/components/ProjectDetail.astro (+ ProjectGallery, ProjectFacts) + ProjectLightbox.astro   # isi halaman project, dipakai publik + preview
src/lib/project-links.ts                                     # kelompok tautan di header project (dari label)
src/components/admin/{MediaPicker,MediaLibrary,LinksEditor,TagInput,NarrativeEditor}.tsx   # island Preact admin
src/lib/{media,media-types,narrative}.ts, src/scripts/admin-form.ts # helper client admin (upload, error, guard simpan, error per field)
src/lib/{asset-purge,cloudinary-sign}.ts, src/lib/validation/errors.ts   # server: hapus asset + Cloudinary, tanda tangan, error API per field
src/lib/attention.ts, src/components/admin/AttentionItem.astro   # Fase 3: sinyal "Perlu perhatian" dashboard (murni, tanpa DB)
src/scripts/{portfolio-list,command-palette}.ts   # Fase 3: interaksi daftar project (cari, urut, hapus + Urungkan), palet Ctrl+K
src/pages/{index,about,sitemap.xml}.astro|ts
src/pages/projects/{index,[id]}.astro
src/pages/preview/portfolio/[slug].astro
src/pages/admin/{index,login,portfolio/*,profile,skills,activities,assets}
src/pages/admin/api/*
src/pages/api/auth/[...all].ts
```

---

## 5. Environment (ringkas — detail di `docs/ENV.md`)

**Wajib (dev, `.env.local`)**: `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_UPLOAD_PRESET`, `PUBLIC_SITE_URL`, `PUBLIC_SITE_NAME`, `PUBLIC_CLOUDINARY_CLOUD_NAME`, `PUBLIC_CLOUDINARY_UPLOAD_PRESET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`.

**Opsional**: `AUTH_TRUSTED_ORIGINS` (comma-separated), `CLOUDINARY_FOLDER`, `CF_*`.

- `PUBLIC_*` = build-time. Secret = Worker secret.
- Production vars ada di `wrangler.jsonc`; secrets via `wrangler secret bulk`.
- Lokasi kredensial: `.env.local` (JANGAN commit).

---

## 6. Commands

```bash
pnpm dev / build / preview / deploy / typecheck
pnpm db:generate / db:migrate / db:studio / db:seed
pnpm exec wrangler secret list | deployments list | rollback | tail
neon status | branches list | connection-string --pooled
```

> `pnpm build` tidak merender route yang query DB (sitemap sudah SSR). Jangan jalankan build saat dev server hidup. `wrangler deploy` tidak build.

---

## 7. Gotchas penting

1. Setelah menambah env schema baru, `pnpm typecheck` bisa gagal sampai `pnpm build` sekali (types `.astro/env.d.ts` digenerate saat build).
2. `Zod .partial()` mewarisi `.default()` → **PATCH parsial harus filter key yang dikirim** (sudah diterapkan di `src/pages/admin/api/portfolio/[id].ts`). Jangan hapus.
3. Script Node pakai `dotenv.config({ path: ['.env.local','.env'] })`.
4. Cache publik 60 dtk; **dev selalu bypass** (`x-cache: BYPASS`). Di produksi `?v=` diabaikan; tunggu ≤60 dtk atau hard refresh. Kunci cache tanpa query string.
5. Cloudinary: preset `ml_default` (Signed), upload `/auto/upload`; hapus asset yang tidak dipakai = permanen (soft delete DB + `destroyImage`, lihat gotcha 40).
6. Deploy: build dulu baru `wrangler deploy`.
7. Login admin: `login.astro` submit via `fetch` JSON ke `/api/auth/sign-in/email` lalu `location.assign(redirect)`; jangan pakai native form POST. Halaman login pakai `AuthLayout` (tanpa sidebar).
8. Profile PUT di-merge dengan row existing (form admin hanya mengirim sebagian field). `profile.cv_url` = satu sumber tombol Resume desktop + mobile.
9. Activities bisa diedit (PATCH). Filter key yang dikirim agar default Zod tidak mereset `order`/`highlights`.
10. Sidebar admin collapse/expand: state `localStorage['admin-sidebar']`, kelas `sidebar-collapsed` di `<html>`. Judul dokumen `Ridwan Pages`, brand `ridwanafazn`.
11. **Public site BUKAN zero-JS.** Halaman publik memuat tab kategori, galeri, lightbox, dan menu mobile. **Three.js/globe tidak lagi dipakai di homepage** (HeroGlobe tidak di-render); jangan menuliskan/mengarahkan "zero-JS" untuk public.
12. **`AUTH_COOKIE_NAME` / `AUTH_COOKIE_DOMAIN` / `AUTH_COOKIE_SECURE` di `wrangler.jsonc` tidak dibaca kode.** `src/lib/auth.ts` hanya memakai `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `AUTH_TRUSTED_ORIGINS`; nama cookie memakai default Better Auth. Jangan menganggapnya sebagai konfigurasi aktif.
13. **`pnpm lint` belum bisa jalan** — `eslint` tidak ada di `devDependencies` dan tidak ada config. Pakai `pnpm typecheck` dulu sampai lint di-setup.
14. **Browser Cache TTL zona = `0` (“Respect Existing Headers”) sejak 2026-11-16.** Sebelumnya `14400` (4 jam), sehingga HTML yang di-cache edge dipaksa `max-age=14400` meski Worker mengirim 60. Jangan menaikkannya lagi: HTML harus ikut `max-age=60` dari `src/middleware.ts`; aset ber-hash tetap `max-age=31536000, immutable`.
15. **Menu mobile & lightbox memakai `inert`** pada konten di belakang overlay + focus trap. Jangan hapus `inert`/trap saat mengubah markup, atau keyboard user bisa masuk ke halaman belakang.
16. **Tanpa JavaScript** menu mobile tidak bisa dibuka; penggantinya `<noscript>` di `Layout.astro` (`.no-js-nav`). Jangan hapus blok itu.
17. **Globe punya jalur gagal.** WebGL tidak tersedia, renderer gagal, tekstur gagal, atau `webglcontextlost` → wrap diberi `data-failed` (CSS `display:none`) tanpa error. `prefers-reduced-motion` mematikan rotasi total. Jangan hapus guard di `src/scripts/hero-globe.ts`.
18. **OG/Twitter selalu dirender** oleh `Layout.astro` dengan default `/og.png` (1200×630). Project tanpa cover/galeri tetap punya kartu share. Lightbox di `/projects/[id]` hanya dirender jika galeri tidak kosong — jangan kembalikan dialog kosong.
19. **Canonical hanya untuk halaman indexable.** Saat `noindex` (404/500/preview), `Layout` tidak merender `<link rel="canonical">`. Jangan menambah canonical manual di halaman error.
20. **Data publik kosong bukan error.** `getAllProjects`/`getSkills`/`getActivities` → `[]`, `getTopProjects` fallback 3 project teratas, `getProjectById` → `null` untuk slug tidak ada (404); error DB tetap 500. Halaman wajib punya empty state, dan `sitemap.xml` tetap mengirim URL statis walau DB gagal.
21. **CSP ada allowlist.** Script/style hanya `'self'` + `'unsafe-inline'` (inline Astro) + `static.cloudflareinsights.com` (Web Analytics zona), gambar `res.cloudinary.com`, koneksi `api.cloudinary.com` + `cloudflareinsights.com`. Menambah script/font/iframe eksternal **wajib** memperbarui `contentSecurityPolicy()` di `src/middleware.ts`, atau fitur itu akan diblokir browser. Jangan menaikkan CSP ke `default-src *`.
22. **Rate limit login** memakai binding `LOGIN_RATE_LIMIT` (10/60 dtk per IP) di `wrangler.jsonc`. Middleware fail-open kalau binding error; Better Auth diberi `cf-connecting-ip` lewat `advanced.ipAddress.ipAddressHeaders` agar tidak memakai bucket global. Jangan hapus `ratelimits` saat mengubah konfigurasi Worker.
23. **`import.meta.env.DEV` bisa `false` di dev Cloudflare** karena `NODE_ENV=production` dari `wrangler.jsonc`; gunakan `import.meta.env.MODE === 'development'` untuk percabangan dev (dipakai untuk mematikan cache halaman di dev). `PROD` juga bisa menyesatkan di dev.
24. **`astro:env` server `access: 'public'` = nilai build-time.** `.env.local` ikut ter-inline ke Worker produksi (pernah membuat `BETTER_AUTH_URL`/`AUTH_TRUSTED_ORIGINS` berisi `localhost`). Untuk nilai yang berbeda dev/produksi pakai `access: 'secret'` agar dibaca runtime. Jangan mengembalikan `BETTER_AUTH_URL`/`AUTH_TRUSTED_ORIGINS` ke `public`.
25. **Heatmap GitHub mengambil HTML publik** `https://github.com/users/ridwanafazn/contributions` (tanpa token). Hasil di-cache 6 jam di `caches.default` + memori dev; fetch timeout 2,5 dtk. Kalau fetch/parse gagal, `getGitHubContributions()` mengembalikan `null` dan section tidak dirender — **jangan** membuat halaman 500. Kalau markup GitHub berubah, ganti ke GraphQL + PAT read-only `GITHUB_TOKEN`.
26. **Desain "Hitam" (live 2026-12-29): butir ini hanya untuk kode lama, lihat `docs/DESIGN.md` §0.0.** **Homepage hero = `HeroSorot`** (sejak 2026-12-10; detail di `docs/DESIGN.md` §0.1b dan HANDOFF). Sisa butir ini menjelaskan `HeroAbstract` lama, yang **tidak dirender** dan hanya disimpan untuk rollback. `Software Engineer` h1 besar dua baris, tagline subtext kecil **Public Sans**, cutout portrait tengah, app GIS Sentry kanan; full-bleed `100vw`; **tanpa CTA/stiker**, label app dihapus; copy desktop `top: 35%`. Section setelah hero **tidak boleh ikut dirombak** saat menyentuh hero. Di ≤980px hero `100svh` + `100dvh` (fallback), margin bawah diisi `box-shadow` ink; portrait mengisi row `1fr` (`object-fit:cover`), app satu grid cell dengan portrait di **kanan-bawah**, copy di dasar; **≤640px marquee disembunyikan** dan copy memakai padding bawah `max(40px, env(safe-area-inset-bottom))` + jarak tagline 20px supaya headline/tagline bernapas; **jangan** kembalikan app ke baris penuh atau `space-between`—itu membuat void/hero panjang. Marquee memakai diamond persegi + `AI APPLICATION ENGINEER`. **Spotlight foto** (2026-11-22): foto asli tampil penuh; **soft blob mask** (`reveal-blob.png`, bukan lingkaran) mengikuti kursor dan membuka easter egg Rengoku full-body yang sudah disejajarkan 1:1 dengan foto; hanya di JS + ≥981px + hover pointer presisi. Quote Inggris+Jepang A/B/C tampil di **kolom kiri bawah** lewat shuffle bag + dwell 160ms; SFX `fire-whoosh.mp3` default OFF lewat tombol `SFX OFF/ON` (kanan-atas portrait) + cooldown 1.2s. Tanpa class `is-spot-ready`/`is-spotting`, foto asli tetap tampil dan Rengoku/quote/SFX tidak muncul. Tracking pointer satu `requestAnimationFrame` + `--hero-spot-x/y`; jangan tambah listener pointer kedua.
27. **Desain "Hitam" (live 2026-12-29): butir ini hanya untuk kode lama, lihat `docs/DESIGN.md` §0.0.** **Navbar homepage digate.** `Layout` menerima `gateNav` + `bareHero`; `Navbar` memasang `data-nav-gate`; CSS gate ada di `global.css` (unlayered); `syncNav()` menampilkan navbar lama setelah **70% tinggi `#hero`**. Script Navbar berjalan sebelum `<main>`/hero ada — **jangan** menganggap hero yang belum ada sebagai “boleh tampil”; kalau hero null, navbar harus hidden. Jangan mengganti navbar ini dengan pill floating baru.
28. **Aset HeroAbstract (rollback; aset HeroSorot di `public/images/hero-sorot/`):** `ridwan-cutout-720.webp` (54 KB) / `ridwan-cutout-900.webp` (74 KB) / `ridwan-cutout.webp` (123 KB) + PNG fallback; `Layout` memakai preload `imagesrcset`/`imagesizes`, `HeroAbstract` memakai `<source srcset>` yang sama. App GIS memakai `srcset` Cloudinary `w_480/800/1200` + `fetchpriority="low"`. Easter egg spotlight memakai `public/images/rengoku.webp` (900×1200, ~67 KB, cutout **full-body** transparan—paha/kaki di bawah tangan ikut—yang sudah diskalakan 0.9× dan ditempatkan di `(23px,127px)` agar proporsi wajah sejajar dengan foto) yang **baru dimuat saat spotlight desktop aktif**; `public/images/reveal-blob.png` (soft mask 400×440) hanya di-declare di media desktop; `public/audio/fire-whoosh.mp3` (~67 KB, Mixkit “Fire woosh”, Mixkit Free License). Font Instrument Serif tidak dipakai lagi (preload, font-face, dan file woff2 dihapus); subtext memakai Public Sans. Noise hero = SVG `feTurbulence` sebagai **tile 160px** — jangan kembalikan ke ukuran penuh hero (long task ±2 dtk di ponsel). Kalau memindahkan foto ke Cloudinary, update CSP/`img-src` dan path `HeroAbstract`.
29. **Vite dev watch** mengabaikan `.taste-skill/**` dan `mockups/shots/**` (`astro.config.mjs`). Tanpa ini, Chrome profile dari screenshot tool memicu `EBUSY` dan error `No Astro CSS at index 0` (penyebab lain dan penangkalnya: HANDOFF §8 butir 27); kalau dev korup: `pnpm exec astro dev stop` lalu `pnpm dev`.
30. **Desain "Hitam" (live 2026-12-29): butir ini hanya untuk kode lama, lihat `docs/DESIGN.md` §0.0.** **Gutter/bottom hero mobile:** `Layout` memasang class `page-home` di `<html>` hanya saat `bareHero`; `global.css` mendefinisikan `--hero-bottom-gap` di `:root` (3rem / 3.5rem / 5rem) dan gradient `#080907` 0–`calc(100svh/100dvh + var(--hero-bottom-gap))` lalu `--color-background`, sehingga gutter kanan, sudut kanan-bawah, dan samping margin hero ikut ink. `.hero-grid` memakai `background-position: -1px 0` agar garis grid tidak jatuh di tepi kiri; `.hero-root` di ≤980px memakai `min-height: 100dvh` + `box-shadow: 0 var(--hero-bottom-gap) 0 var(--hero-ink)` agar margin bawah tidak tampak cream di atas browser bar. Jangan jadikan background ini global—halaman non-home harus cream. Kalau mengubah gap mobile, ubah `--hero-bottom-gap` di `:root` (bukan di komponen) supaya gradient, margin, dan shadow tetap sinkron.
31. **Island playful = Preact compat, bukan React penuh.** `@astrojs/preact` dipasang dengan `compat: true`; `ProjectTrail.tsx` (ImageTrail) memakai `preact/hooks` + RAF, dan `SfxSpark.tsx` (ClickSpark) memakai canvas 2D — keduanya tanpa GSAP. Keduanya di-render dengan `client:media="(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"` — mobile/reduced-motion tidak boleh mengunduh runtime. Jangan menambahkan React penuh atau Framer; kalau butuh komponen React Bits lain, adaptasi ke Preact dan ukur bundle dulu. **GSAP** (core + ScrollTrigger + SplitText) dipakai sejak 2026-12-06 untuk motion halaman publik lewat `src/scripts/motion.ts` (dynamic import, scroll native, konten tetap terlihat tanpa JS / reduced motion); jangan tambahkan Lenis/smooth scroll. `pnpm typecheck` memakai `jsxImportSource: "preact"` di `tsconfig.json`.
32. **Galeri di form edit project: sumber kebenaran = data tersimpan, bukan DOM.** Jangan menyusun `gallery` dari tampilan pustaka (urutan acak, caption/alt hilang). `MediaPicker` memulai dari `initialGallery`/`initialCoverId` (data tersimpan) dan input hidden `gallery`/`coverImageId` **`disabled` sampai diubah**; skrip form memakai `FormData.has()` sehingga simpan tanpa menyentuh media tidak mengirim `gallery`/`coverImageId`. Jangan mengaktifkan input itu dari awal. Detail di `docs/TRD.md` §3.2.
33. **Media Picker (2026-12-06).** Semua tombol di dalam island harus `type="button"` (island ada di dalam `<form>`; default `submit` akan menyimpan). Enter di `<input>` diblok di root island supaya tidak men-submit form. Event `input`/`change` dialog pustaka dihentikan (`stopPropagation`) supaya mengetik di kotak cari tidak menandai form "belum disimpan"; perubahan cover/galeri memakai event `media:change`. Halaman edit tidak lagi memuat semua asset: hanya metadata gambar yang dipakai (`getAssetsByIds`), pustaka lengkap diambil berhalaman dari `GET /admin/api/assets`. Gambar yang sudah di-soft-delete tetap muncul di galeri sebagai "Gambar sudah dihapus" supaya bisa dilepas. `listAssets` (limit 100) sudah **dihapus**; jangan membuatnya lagi, pakai `searchAssets`. Id di jsonb `portfolios.gallery` tidak dijamin UUID (era Sanity/simpan lama): `getAssetUsageMap` dan `getAssetsByIds` menyaringnya dengan `UUID_RE` sebelum masuk `inArray`/`notInArray`, karena id non-UUID membuat Postgres melempar `22P02` dan menjatuhkan `/admin/assets` serta semua halaman edit.
34. **Hapus asset aman.** `DELETE /admin/api/assets/[id]` menolak (409 + `usedIn`) bila masih dipakai cover/galeri project; UI mengirim ulang dengan `?force=1` hanya setelah konfirmasi (lalu hanya disembunyikan, lihat gotcha 40). `POST /admin/api/assets` divalidasi Zod (`assetCreateSchema`); jangan kembali ke `createAsset(body)` mentah.
35. **Pintu admin.** Sejak desain "Hitam": tiga klik/ketuk cepat di teks hak cipta footer → `/admin`. Sebelumnya: Di HeroSorot: tiga klik/ketuk cepat di katakana kiri → `/admin`. Di HeroAbstract lama: tiga klik/ketuk cepat pada `.hero-app-frame` → `/admin`. Wrapper `.hero-app-wrap` harus tetap `pointer-events: none` (jangan blok klik ke foto/spotlight); hanya frame yang `auto`. Skrip ini terpisah dari blok spotlight (spotlight keluar lebih awal di ponsel). Bukan bypass auth, hanya navigasi.
36. **Kontrak island form project (Fase 2, 2026-12-06).** `LinksEditor` (`links`) dan `TagInput` (`techStack`) memakai pola gotcha 32: input hidden JSON `disabled` sampai diubah, skrip form memakai `FormData.has()`, belum disentuh = tidak dikirim. Perubahan lewat tombol/seret memancarkan `field:change` (`notifyFieldChange`) supaya "Belum disimpan" menyala. Pembungkus isian memakai `data-field="<nama field API>"`; `showFieldErrors`/`clearFieldError` hanya mengelola `<p data-field-error>` dan atribut bertanda `data-field-invalid`, jangan mencabut semua `aria-invalid` (island memasang miliknya sendiri, mis. baris link setengah terisi). Enter di input island harus `preventDefault` + `stopPropagation`. Sebelum menyusun payload, skrip form memanggil `flushPendingInput` (blur sebentar) agar chip yang belum di-Enter dan URL yang belum dinormalisasi ikut tersimpan; URL di LinksEditor sengaja `type="text"` supaya Ctrl+S tidak memunculkan gelembung validasi bawaan. Kolom `links[].icon` tidak dirender di situs mana pun: editor mempertahankan nilai lama, jangan menimpanya dengan default.
37. **Hidrasi Preact membuang isi `<textarea>`.** SSR merender `value` sebagai teks anak textarea, tetapi hidrasi membuang anak itu dan tidak mengisi ulang `.value`: DOM kosong padahal state terisi, dan menyimpan akan menghapus `longDescription`. `NarrativeEditor` mengisi ulang di `useLayoutEffect` saat mount. Island baru dengan `<textarea>` bernilai awal wajib diuji: `FormData` awal harus sama dengan data tersimpan. Input satu baris membuang baris baru dari teks tempel, jadi `TagInput` memecah daftar di `onPaste`.
38. **Urutan dan slug di form project.** Payload edit **tidak boleh** memuat `order`: dulu `Number(fd.get('order') ?? 0)`, jadi menghapus inputnya tanpa menghapus baris payload akan mereset semua urutan jadi 0. `slug` hanya dikirim bila pengguna membuka kuncinya (tombol Ubah). `POST /admin/api/portfolio` tanpa `order` memakai `nextPortfolioOrder()`. Slug ganda → Postgres `23505` → 409 di field `slug` (unik di tingkat DB, `portfolios_slug_unique`, dan **termasuk project yang sudah di-soft-delete**: slugnya belum bebas) (`toApiFailure` mengecek `err` dan `err.cause`).
39. **Preview = halaman publik.** `ProjectDetail.astro` (artikel + skrip slider/lightbox) dan `ProjectLightbox.astro` dipakai `/projects/[id]` dan `/preview/portfolio/[slug]`; ubah tampilan project **hanya** di sana. Lightbox wajib di `<Fragment slot="overlay">` Layout, di luar `<main>`: skripnya memberi `inert` pada `<main>`, dan di dalam `<main>` tombol lightbox ikut mati. `parseNarrative` hanya di `src/lib/narrative.ts`. Data preview dari `getProjectForPreview` (memakai `toProject` yang sama, tanpa filter status).
40. **Hapus asset permanen (Fase 2).** Tidak dipakai → soft delete DB dulu, lalu `destroyImage` (`image/destroy`, `invalidate=true`, best-effort: gagal = `purged:false` + toast, DB tetap konsisten). Dipakai + `?force=1` → hanya soft delete, file Cloudinary dibiarkan. Hapus massal (`POST /admin/api/assets/bulk-delete`) melewati yang dipakai. `signCloudinary` cocok dengan contoh tanda tangan di dokumentasi Cloudinary (secret `abcd` → `bfd09f95…`), `destroyImage` sudah teruji (konfirmasi pemilik, 2026-12-16).
41. **Hapus project = soft delete + Urungkan (Fase 3).** `DELETE /admin/api/portfolio/[id]` mengisi `deletedAt`; `POST /admin/api/portfolio/[id]/restore` (`restorePortfolio`) hanya memulihkan baris yang memang terhapus dan tidak bisa bentrok slug (baris terhapus tetap memegangnya, gotcha 38). Daftar project **tidak boleh me-reload** setelah hapus: reload mematikan toast Urungkan. Tidak ada UI Sampah, dan `getPortfolio(id)` tidak menyaring `deletedAt`, jadi halaman edit/publish/archive masih bisa membuka project terhapus lewat URL langsung. `window.toast(pesan, tipe, { action, duration })` mendukung tombol; jangan menyisipkan label/pesan lewat `innerHTML`.
42. **Daftar project: dua tampilan, satu sumber (Fase 3).** Tabel desktop dan kartu ponsel memuat baris yang sama (`[data-row]`, `data-title`, `data-search`); cari/hapus/urut harus diterapkan ke keduanya lewat `src/scripts/portfolio-list.ts`. `POST /admin/api/portfolio/reorder` memberi `order` = index dari `ids`, jadi yang dikirim harus **seluruh** daftar: urut dikunci saat mencari atau saat filter status aktif. Simpan ▲▼ di-debounce dan diserialkan (satu permintaan terbang); permintaan beruntun akan saling menimpa karena tiap simpan menulis N baris.
43. **Palet Ctrl/Cmd+K = `<dialog>` modal asli (Fase 3).** Tailwind preflight membuang `margin: auto` dialog, jadi posisinya eksplisit (`mx-auto mt-[12vh]`). Daftar halaman datang dari `data-pages` di `<dialog>` (turunan `nav` AdminLayout): halaman admin baru cukup ditambahkan ke `nav`. Palet tidak terbuka bila elemen `[aria-modal="true"]`/`dialog[open]` lain terlihat (pustaka gambar), dan menelan Ctrl/Cmd+S supaya form di belakangnya tidak tersimpan. `GET /admin/api/portfolio?lite=1` hanya mengembalikan `{id,title,slug,role,status}`; 401/error → palet tetap memuat Halaman dan Aksi.
44. **"Perlu perhatian" dihitung di `src/lib/attention.ts` (murni, Fase 3).** Cover/galeri/narasi/link hanya untuk project **published**; draft hanya ditandai bila gambarnya hilang; arsip dilewati. Id galeri non-UUID dianggap hilang. Sinyal baru = ubah `buildAttention` lalu uji dengan node (`node --experimental-strip-types`, tanpa DB); jangan menambah query per sinyal. Gagal memuat tidak boleh menjatuhkan dashboard (`getAttentionReport().catch(() => null)`).
45. **Kategori project ≠ `status`.** `portfolios.category` (professional/client/exploration/college, daftar di `db/schema/enums.ts`) hanya untuk tab `/projects`. Migrasi 0002 **harus** jalan sebelum deploy. Tab dan pagination (10 per halaman) dikerjakan di browser karena kunci cache edge mengabaikan query string; jangan pindahkan ke server lewat `?kategori=`.

---

## 8. Yang TIDAK perlu ditanyakan lagi

- Stack: Neon + Drizzle + Better Auth + Cloudinary + Cloudflare Workers ✅
- Public SSR + edge cache, admin/preview SSR ✅
- Sanity **sudah dihapus** ✅
- Data project sudah di Neon ✅ (20 project: 15 published, 5 archived; per 2026-12-30)
- Deploy: Workers (`wrangler deploy`) ✅
- Auth: session cookie + scrypt ✅

---

## 9. Referensi

| Doc | Path |
|---|---|
| **HANDOFF (current state)** | `docs/HANDOFF.md` |
| PRD | `docs/PRD.md` |
| TRD | `docs/TRD.md` |
| ERD | `docs/ERD.md` |
| TASKS | `docs/TASKS.md` |
| DESIGN | `docs/DESIGN.md` |
| ENV | `docs/ENV.md` |
| RUNBOOK | `docs/RUNBOOK.md` |
| MIGRATION LOG | `docs/MIGRATION_LOG.md` |
| ADR | `docs/ADR/` |
