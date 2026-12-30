# AGENTS.md — Portofx v2

> **Pointer root.** Konteks lengkap: [`docs/AGENTS.md`](docs/AGENTS.md) · **state terbaru: [`docs/HANDOFF.md`](docs/HANDOFF.md)**

## Stack

- **Astro 7.4.5** — public **SSR + edge cache 60s**, admin/preview SSR (`prerender = false`)
- **Neon Postgres** — Drizzle ORM 0.45.4
- **Better Auth 1.7.20** — scrypt (`@noble/hashes`), bukan Lucia/argon2
- **Cloudinary** — signed upload, transform URL
- **Cloudflare Workers** — `@astrojs/cloudflare@14.4.7`, `wrangler deploy` (bukan Pages)
- **Preact 10.28** — island React Bits (`ProjectTrail`) desktop-only via `@astrojs/preact` compat

## Aturan cepat

1. **Jangan** `output: 'hybrid'` (dihapus Astro 7).
2. **Jangan** `lucia` / `argon2`.
3. **Jangan** `wrangler pages deploy`.
4. **Jangan** taruh secrets di `wrangler.jsonc` vars.
5. **Jangan** hapus `optimizeDeps.exclude` better-auth.
6. **PATCH parsial** harus filter key yang dikirim (Zod default leak).
7. **Jangan** commit `.env.local`.
8. **Setiap perubahan wajib update `.md` terkait di commit yang sama** (peta dokumen: `docs/AGENTS.md` §3). Jangan menunda ke commit `docs:` terpisah.

## Status

- **Desain publik "Hitam"** (2026-12-29, **live**): latar gelap doff, label Inggris, penjelasan Indonesia. Beranda = hero foto kemeja hitam + Technologies + GitHub + Contact; About dan Projects hanya di path sendiri; navigasi About · Projects · Contact · Resume; logo teks `ridwanafazn.`. Token publik di `src/styles/site.css` (`html.site`); admin tetap memakai `global.css`. Pintu admin = tiga klik cepat di teks hak cipta footer. Detail: `docs/DESIGN.md` §0.0. ID deploy: `docs/HANDOFF.md` §2.
- Migrasi Sanity → Neon **selesai** (project, asset, profile, skills, activities).
- Admin panel + galeri gambar **selesai**; public **SSR + cache**.
- **Live**: https://ridwanafazn.my.id (`www` → 301 apex) · fallback https://portofx-v2.ridwanafzn.workers.dev
- **Tampilan lama** (HeroSorot, HeroAbstract, ledger, motion GSAP): **tidak dirender lagi**; kodenya masih di repo untuk rollback sampai pemilik setuju dihapus.
- **Admin UX Fase 1** (2026-12-06, **kode selesai, deploy `0d72a706`**): Media Picker v2 (island Preact `MediaPicker`/`MediaLibrary`), pustaka gambar berhalaman + cari + hapus aman, penanda "belum disimpan" + Ctrl+S, dan pintu admin triple-klik di jendela GIS Sentry hero. Detail: `docs/HANDOFF.md`.
- **Admin UX Fase 2** (2026-12-06, **kode selesai, deploy `0d72a706`**): error per field, editor Links/Tech stack/narasi (`##`), slug terkunci + urutan tanpa input, hapus asset permanen ke Cloudinary + hapus massal, preview memakai komponen yang sama dengan halaman publik. `destroyImage` sudah teruji (konfirmasi pemilik, 2026-12-16); `pnpm build` sudah dijalankan setelah Fase 3 (hijau). Detail: `docs/HANDOFF.md`.
- **Admin UX Fase 3** (2026-12-06, **kode selesai, deploy `0d72a706`**): dashboard "Perlu perhatian", cari + ▲▼ ponsel di daftar project, Urungkan hapus project (`restore`), palet `Ctrl+K`. `pnpm build` hijau setelah Fase 1–3 (2026-12-06). Detail: `docs/HANDOFF.md`.
- **Halaman proyek** (susunan banner → judul + fakta → galeri → cerita, sejak 2026-12-25): dipertahankan di desain "Hitam", narasi dan Highlights kini terlipat. Sejak 2026-12-30 (deploy `4ea1212f`): kartu fakta selebar halaman, Next project satu baris, tanpa ajakan kontak di `/projects*`.
- **SEO per proyek**: jalan di produksi sejak deploy `f44db898` (2026-12-27), tetapi kodenya **belum di-commit** (keputusan pemilik): `src/lib/content.ts`, `src/types/index.ts`, `src/pages/sitemap.xml.ts`, dan sebagian `src/pages/projects/[id].astro`. Deploy dari checkout bersih akan menghilangkannya.
- **Kategori project + tab `/projects`** (2026-12-12, **live**, deploy `2142aae3`): tab dan pagination 10 per halaman. Detail: `docs/HANDOFF.md`.
- **Data** (query baca-saja 2026-12-30): **20 project**: 15 `published` (Professional 4 · Client 3 · Exploration 6 · College 2; semua punya cover) dan 5 `archived` (`gaspol-steam` tanpa cover, `nourishify`, `bakerman`, `orchestrix`, `zenithxzn`), 185 asset aktif.
- **Branch**: `origin/main` = versi produksi (`redesign/tenang` digabung 2026-12-29), kecuali kode SEO lokal di atas. Branch `main` **lokal** di komputer pemilik adalah riwayat lama tanpa leluhur bersama: jangan di-push.

## Dokumen

| Dokumen | Path |
|---|---|
| **HANDOFF** | [`docs/HANDOFF.md`](docs/HANDOFF.md) |
| Instruksi lengkap | [`docs/AGENTS.md`](docs/AGENTS.md) |
| PRODUCT (product truth untuk skill impeccable) | [`PRODUCT.md`](PRODUCT.md) |
| PRD | [`docs/PRD.md`](docs/PRD.md) |
| TRD | [`docs/TRD.md`](docs/TRD.md) |
| ERD | [`docs/ERD.md`](docs/ERD.md) |
| TASKS | [`docs/TASKS.md`](docs/TASKS.md) |
| DESIGN | [`docs/DESIGN.md`](docs/DESIGN.md) |
| ENV | [`docs/ENV.md`](docs/ENV.md) |
| RUNBOOK | [`docs/RUNBOOK.md`](docs/RUNBOOK.md) |
| MIGRATION_LOG | [`docs/MIGRATION_LOG.md`](docs/MIGRATION_LOG.md) |

## Konteks untuk agent baru

> "Baca `docs/HANDOFF.md` dulu. Project: portfolio Astro 7 SSR di Cloudflare Workers, DB Neon, auth Better Auth, asset Cloudinary. Sanity sudah dihapus. Admin panel & galeri sudah jalan; live di https://ridwanafazn.my.id (www → 301 apex). Data per 2026-12-30: 15 project published, 5 archived. Jangan pakai `output:'hybrid'`, Lucia, argon2, atau `wrangler pages deploy`. Public site **bukan** zero-JS (tab kategori, galeri, lightbox, menu ponsel). Desain publik = "Hitam" (`docs/DESIGN.md` §0.0); HeroSorot/HeroAbstract hanya disimpan untuk rollback."
