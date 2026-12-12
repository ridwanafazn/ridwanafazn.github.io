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

- Migrasi Sanity → Neon **selesai** (13 project, 55 asset, 54 gambar galeri, profile, skills, 2 activities).
- Admin panel + galeri gambar **selesai**; public **SSR + cache**.
- **Live**: https://ridwanafazn.my.id (`www` → 301 apex) · fallback https://portofx-v2.ridwanafzn.workers.dev
- **Hero homepage**: **HeroAbstract** (2026-11-21) — full-bleed, cutout portrait, app GIS Sentry, navbar gate 70%; **spotlight foto** (2026-11-22) — soft blob mask mengikuti kursor, membuka easter egg Rengoku yang sejajar dengan foto + quote Inggris/Jepang di kiri bawah (shuffle bag; marker lime di kiri) + SFX Mixkit default OFF; **mobile** (≤640px) marquee bawah dihilangkan + copy/tagline lebih bernapas; **live** (deploy `33faa70d`).
- **Hero homepage = HeroSorot** (2026-12-10, **live**, deploy `8ea6f1bb`): "Software Engineer" di belakang sosok + outline "Engineer" di depan badan (HP: judul di atas kepala), diam, sorot mengganti potret jadi Chrollo + quote (tanpa suara), scroll huruf membuyar → Ridwan berubah wujud jadi Chrollo → terbakar jadi serpihan; hero = snap dua arah: sedikit scroll turun → diantar otomatis (tween, animasi ikut terputar) sampai hero habis, sedikit naik dari situ → diantar kembali ke atas (tanpa lembar profil di hero); Lighthouse lokal desktop 97–100, mobile 61–96 (mesin lokal bising; cek ulang di PageSpeed setelah deploy); pintu admin = tiga klik di katakana kiri. HeroAbstract masih di repo untuk rollback. Baris peran "AI · Backend · Fullstack" (hero tanpa tautan), serta tampilan baru **matahari oranye** tidak bulat sempurna (latar krem berkisi dan berarsir, judul tinta): **live** sejak 2026-12-10. Detail: `docs/HANDOFF.md`.
- **Admin UX Fase 1** (2026-12-06, **kode selesai, deploy `0d72a706`**): Media Picker v2 (island Preact `MediaPicker`/`MediaLibrary`), pustaka gambar berhalaman + cari + hapus aman, penanda "belum disimpan" + Ctrl+S, dan pintu admin triple-klik di jendela GIS Sentry hero. Detail: `docs/HANDOFF.md`.
- **Admin UX Fase 2** (2026-12-06, **kode selesai, deploy `0d72a706`**): error per field, editor Links/Tech stack/narasi (`##`), slug terkunci + urutan tanpa input, hapus asset permanen ke Cloudinary + hapus massal, preview memakai komponen yang sama dengan halaman publik. `destroyImage` belum diuji ke Cloudinary asli; `pnpm build` sudah dijalankan setelah Fase 3 (hijau). Detail: `docs/HANDOFF.md`.
- **Admin UX Fase 3** (2026-12-06, **kode selesai, deploy `0d72a706`**): dashboard "Perlu perhatian", cari + ▲▼ ponsel di daftar project, Urungkan hapus project (`restore`), palet `Ctrl+K`. `pnpm build` hijau setelah Fase 1–3 (2026-12-06; `dist/` terbaru, belum di-deploy). Detail: `docs/HANDOFF.md`.
- **Kategori project + tab `/projects`** (2026-12-12, **live**, deploy `2142aae3`): Professional 4 · Client 3 · Exploration 7 · College 4, pagination 10 per halaman. Detail: `docs/HANDOFF.md`.
- **Data** (diverifikasi 2026-12-06): 18 project (semua published), cover terpasang di semua project, 111 asset.
- **Branch**: `main` (sudah ada commit + deploy; branch `migrate/astro-ssr-neon` sudah selesai).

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

> "Baca `docs/HANDOFF.md` dulu. Project: portfolio Astro 7 SSR di Cloudflare Workers, DB Neon, auth Better Auth, asset Cloudinary. Sanity sudah dihapus. Admin panel & galeri sudah jalan (54 foto); live di https://ridwanafazn.my.id (www → 301 apex). Data per 2026-12-06: 18 project published, semua punya cover. Jangan pakai `output:'hybrid'`, Lucia, argon2, atau `wrangler pages deploy`. Public site **bukan** zero-JS (reveal + ledger + slider galeri + menu). Hero homepage = HeroAbstract + spotlight Rengoku/quote/SFX (live, deploy `33faa70d`), mobile marquee off; bukan globe lama."
