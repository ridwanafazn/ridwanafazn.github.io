# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Utama: recruiter teknis yang scan ±30 detik.** Mereka mencari **Software Engineer** (arah diubah 2026-12-10): terbuka untuk peran backend, fullstack, atau AI engineer, dengan bukti kuat di backend/sistem dan AI terapan (RAG, ML, sistem rekomendasi). Mereka datang dari tautan CV/LinkedIn/lamaran, sering belum kenal Ridwan, dan memutuskan cepat apakah layak lanjut.
- Pendukung: hiring manager/engineer yang membuka case study untuk memeriksa kedalaman teknis; klien freelance (sekunder, tidak menyetir keputusan desain).
- Ridwan sendiri sebagai satu-satunya admin (admin panel bukan bagian dari pengalaman publik).

## Product Purpose

Portfolio pribadi Ridwan Ahmad Fauzan. Dalam 30 detik recruiter harus menangkap: (1) ini Software Engineer (backend / fullstack / AI), (2) ada bukti nyata berupa project yang sudah dibangun, (3) cara menghubungi atau langkah berikutnya jelas.

Sukses = recruiter melakukan salah satu: **email langsung**, **unduh CV (PDF)**, **buka LinkedIn**, atau **masuk ke case study** project unggulan.

## Positioning

Situs ini sendiri adalah bukti backend: Astro SSR di Cloudflare Workers dengan edge cache, Neon Postgres + Drizzle, Better Auth, Cloudinary signed upload, dan admin panel/CMS buatan sendiri. Project-nya mencakup sistem backend (Go, NestJS, Java/Spring), AI terapan (RAG di SELA, rekomendasi di Jymz, ML di Khatsphere/GIS Sentry), dan GIS. Tagline yang sudah dipakai: “Keep it simple, make it scale.”

## Operating Context

- Dibaca recruiter di desktop (laptop) maupun HP; momen penting tidak boleh hanya muncul saat hover di desktop.
- Konten dikelola lewat admin (`/admin`); halaman publik SSR + edge cache 60s, jadi perubahan admin tampil tanpa deploy.
- Halaman publik: `/` (landing, prioritas utama), `/projects`, `/projects/[id]` (case study), `/about`, 404/500.

## Capabilities and Constraints

- **Bahasa publik: full English** (keputusan 2026-12-06). Saat ini copy masih campuran (hero Inggris, halaman lain Indonesia, `lang="id"`); migrasi ke Inggris termasuk label UI dan konten di admin. Dokumentasi internal (`docs/`) tetap berbahasa Indonesia.
- Stack dan aturan teknis: lihat `AGENTS.md` (Astro 7 SSR, tanpa `output: 'hybrid'`, Workers via `wrangler deploy`, Preact compat untuk island — bukan React penuh).
- Anggaran performa yang sudah dicapai dan harus dijaga: Lighthouse perf 0.99, a11y/BP/SEO 100, LCP 2.2s, CLS 0; target JS publik < 60 KB di luar efek berat. Island interaktif hanya di-load sesuai media query; mobile tidak mengunduh runtime yang tidak dipakai.
- Konten harus tetap terlihat tanpa JS dan dengan `prefers-reduced-motion`.
- Case study ditulis sebagai teks `##` di admin (Masalah/Keputusan/Hasil); tidak ada block editor.
- CV: field `cvUrl` di profil, dipakai tombol Resume di navbar. Hero sengaja tanpa tautan (keputusan pemilik 2026-12-10).
- **Belum diputuskan:** apakah easter egg Rengoku + SFX dipertahankan di arah baru.

## Brand Commitments

- Nama tampil: Ridwan (`ridwanafazn`), domain https://ridwanafazn.my.id.
- Tagline “Keep it simple, make it scale.” dan baris peran “AI · Backend · Fullstack” dipakai di hero.
- Foto cutout `public/images/ridwan-cutout*.webp` adalah aset identitas utama.
- Kontak: email `mailto:` di homepage, LinkedIn `https://www.linkedin.com/in/ridwanafazn/`, GitHub, Instagram (footer).
- Dukungan: “Traktir kopi” → `https://saweria.co/seihitsuyu`, di footer (terpisah dari tautan sosial) dan sebagai tombol melayang di luar hero.

## Evidence on Hand

- 13 project di Neon; 11 punya screenshot galeri (Khatsphere tidak punya gambar); **0 cover** (sedang dibuat sebagai banner HTML di `design/banners/`, sesi terpisah).
- Angka nyata di case study (contoh: GIS Sentry, metrik model di halaman project). Hanya angka yang ada di konten boleh dipakai; jangan mengarang metrik, klien, atau testimoni.
- Riwayat pengalaman, pendidikan, sertifikasi, volunteering di profil (`/about`).
- Heatmap kontribusi GitHub 12 bulan (endpoint publik, cache 6 jam).
- Tidak ada testimoni, logo klien, atau press — jangan dibuat-buat.

## Product Principles

1. **30 detik pertama milik bukti engineering (backend dan AI paling kuat).** Setiap elemen di landing harus menjawab “bisa apa dan buktinya mana”, bukan sekadar daftar tool.
2. **Karya ditampilkan besar.** Screenshot dan hasil project adalah bukti; jangan diperkecil jadi ikon.
3. **Karakter tanpa mengorbankan kecepatan.** Situs cepat dan aksesibel adalah bagian dari klaim backend; efek tidak boleh merusak anggaran performa.
4. **Setiap pengunjung dapat momen yang sama.** Momen khas harus terasa juga di HP dan tanpa hover.
5. **Jalan keluar selalu jelas.** Email, CV, LinkedIn, dan case study bisa dicapai dari mana saja tanpa mencari.

## Accessibility & Inclusion

Pertahankan kontrak yang sudah ada di `docs/DESIGN.md` §4: Lighthouse a11y 100, `prefers-reduced-motion` dihormati (animasi berhenti, bukan diperlambat), konten terlihat tanpa JS, focus trap + `inert` untuk overlay, kontras teks ≥ 4.5:1.
