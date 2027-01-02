# DESIGN — UI/UX Public + Admin

> **Terakhir diperbarui: 2026-12-30 (§0.0).** Sumber kebenaran visual = `src/styles/site.css` (publik), `src/styles/global.css` (dasar + admin) + kelas Tailwind di komponen. Dokumen ini menjelaskan **apa yang benar-benar ada**, bukan rencana lama.
>
> Riwayat: dokumen versi Shadcn/glassmorphism (2024) sudah **tidak berlaku**. Revamp editorial (2026-11-11, lihat `.kilo/plans/`) menghasilkan tampilan yang sekarang.

---

## 0.0 Desain "Hitam" (halaman publik) — 2026-12-29, LIVE

> **Berlaku untuk semua halaman publik.** §0.1b–§0.8, §1 (token publik), §2, dan §5 di bawah adalah **arsip** tampilan sebelumnya yang tidak dirender lagi. Admin dan login tidak berubah dan tetap memakai token `global.css`. Versi terang "Tenang" (hari yang sama) digantikan sebelum pernah di-commit.

**Arah (keputusan pemilik 2026-12-29).** Sedekat mungkin dengan moslemjawich.vercel.app: huruf, tata letak, dan sosok di tengah hero; **jangan text-heavy** (gambar, logo, dan ikon dulu, teks panjang dilipat); **bagian yang punya path sendiri tidak ditampilkan di beranda**; latar hitam dengan teks kontras; **berwarna tetapi doff**: warna rata saja (keputusan pemilik 2026-12-29: gradient, cahaya, dan kilap dilarang; versi hitam-putih dan versi matahari oranye sama-sama ditolak); label berbahasa Inggris, penjelasan tetap Indonesia. Yang tidak ditiru: robot dan kalimat milik situs itu, telemetri palsu (koordinat, ID), teks 10px redup, dan grid miring yang bergerak.

**Token** (`src/styles/site.css`, hanya di bawah `html.site` yang dipasang `Layout.astro`):

| Peran | Nilai |
|---|---|
| Latar / footer | `#101010` / `#0a0a0a` |
| Kartu / permukaan dalam kartu | `#191919` / `#222222` |
| Teks / teks kedua (kontras ±9:1) | `#ffffff` / `#c2c2bf` |
| Garis / garis kuat | `#303030` / `#5a5a58` |
| Aksen / saat disorot | tanah liat `#d9652b` / `#e8834f`; teks di atas aksen hitam. Teks isi dan judul tetap putih |

**Huruf** (self-host di `public/fonts`): Syncopate 400/700 untuk judul (sangat lebar, jadi ukurannya kecil: `.t-page`, `.t-section`, `.t-item`), Space Grotesk untuk teks, JetBrains Mono untuk `.label` (minimal 12px).

**Komponen.** `SectionHead.astro` (nomor, garis, label, judul), `ProjectCard.astro` (cover, kategori, panah bulat, dua baris teks, ikon brand stack), `PortraitCard.astro`, `Fold.astro` (kartu lipat berikon, `<details>`, tanpa JS). Nama teknologi → ikon: `brandKey()` di `src/components/brand.ts`. Kelas `.card` (radius 1rem), `.btn` pil, `.round`, `.tab`.

**Halaman.**
- **Beranda:** hero setinggi layar (foto tengah, nama melintang di dada, tombol Projects dan About me; **di ponsel ≤767px hanya "Ridwan" dan peran**, tanpa fakta dan tombol, keputusan pemilik 2026-12-30), lalu 01 Technologies (baris ringkas: kategori kiri, ikon 16px + nama kanan), 02 GitHub, 03 Contact (footer). About, Projects, dan Experience hanya ada di path masing-masing; navigasi hanya About, Projects, Contact, dan tombol Resume.
- **`/projects`:** grid dua kolom, tab pil, 10 per halaman. **`/projects/[id]`:** banner → judul kiri + tombol kanan → kartu fakta selebar halaman (Role dan tautan sejajar, chip stack di bawahnya; sejak 2026-12-30, supaya tidak ada kolom kosong) → galeri → The story (narasi dan Highlights terlipat, tetap ada di HTML; kartu terakhir melebar bila jumlahnya ganjil) → Next project (satu baris: nama + ikon stack, tanpa gambar dan penjelasan). Halaman proyek **tanpa ajakan kontak** (`contact={false}` di `Layout`): footer hanya baris hak cipta (pintu admin tetap ada) dan menu Contact menuju `/#contact`. **`/about`:** judul, bio, dan angka berikon di kolom kiri, foto batik di kolom kanan sejajar judul (sejak 2027-01-02, supaya muat satu layar desktop), kartu pengalaman berlogo, cincin nilai pendidikan, sertifikat, volunteering.

**Foto hero.** Foto pemilik berkemeja hitam (`public/images/hero-sorot/ridwan*.webp`), berwarna, di latar gelap dengan cahaya tipis abu hangat di belakang badan (satu-satunya gradient di situs, permintaan pemilik 2026-12-29; latar teal ditolak); `FIGURE` di `src/pages/index.astro`. Berkas `ridwan*.webp` **masih dipakai**: jangan ikut dihapus saat kode hero lama dibersihkan.

**Warna lain.** Ikon teknologi memakai warna mereknya (`brandColor()` di `brand.ts`; merek hitam tampil putih). Kartu Experience: angka dan latar rata mengikuti warna organisasi (`--org`, dari `org-logos.ts`). Heatmap GitHub hijau, latar foto `/about` bidang diagonal rata abu hangat + satu pita tanah liat + garis tipis (SVG di `PortraitCard.astro`, tanpa gradient; menggantikan `#3a3835` polos, permintaan pemilik 2027-01-02), footer berlatar tulisan samar `ridwanafazn` (`.wordmark`).

**Logo.** Teks `ridwanafazn.` (Space Grotesk 700, huruf kecil, bertitik; Syncopate tidak punya huruf kecil) di kiri atas; huruf R polos hanya untuk `public/favicon.svg`. Tombol Resume di navbar memakai `.btn-solid` (isi putih, teks hitam).

**Logo organisasi** (`public/images/orgs`, dipetakan dari nama di `src/lib/org-logos.ts`). Dari kanal resmi, kecuali Len (Wikipedia Indonesia): smkit.assyifa.sch.id, rsvp.withgoogle.com (gambar The Arcade), aplikasi SMILE FEST (Ringkai Binar), lapi-itb.com, Facebook maqdis.co.id, Instagram @satuinteraksi (Satu Interaksi Charity). Latar transparan (putih dihapus), hanya warna yang terlalu gelap dicerahkan, dengan rona tetap; dari gambar Arcade hanya tulisannya. Di kartu Experience logo berada tepat di bawah angka besar 01–06 (keputusan pemilik 2026-12-29; versi logo di kotak putih ditolak). Merek milik masing-masing organisasi. Tanpa logo → ikon biasa. Organisasi baru: tambah berkas dan satu baris pola.

**Bahasa.** Navigasi, judul, tombol, label, dan bulan: Inggris. Subjudul narasi dari database dipetakan saat tampil (`HEADINGS` di `ProjectDetail.astro`), begitu juga bulan dan jenis kerja (`src/lib/experience.ts`); database tidak diubah. Label tautan proyek tampil sesuai isi admin.

**Gerak.** Foto hero masuk sekali (mati pada `prefers-reduced-motion`), selebihnya hover/fokus. Tanpa GSAP, reveal, atau scroll yang diantar.

**Kode lama yang belum dihapus** (tidak dirender, untuk rollback sampai pemilik setuju): `HeroSorot`, `HeroAbstract`, `HeroGlobe`, `ProjectLedger`, `ProjectTrail`, `PageHeader`, `SectionHeader`, `Tag`, `FloatingNav`, `scripts/motion.ts`, `scripts/landing-motion.ts`, `hero-sorot.css`, dan aturan `land-*` di `global.css`.

---

## 0. Reality check — klaim lama vs kondisi aktual

| Klaim di dokumen lama | Aktual (2026-12-29) |
|---|---|
| "Public site **zero-JS**" | **Salah.** Public memuat tab kategori, galeri, lightbox, dan menu mobile (§0.0). |
| Palette blue-800 + orange accent + dark mode otomatis | **Salah.** Publik: latar gelap tetap + aksen tanah liat (§0.0). Admin: kertas hangat. **Tidak ada dark mode otomatis** (tidak ada `prefers-color-scheme` maupun toggle). |
| Admin pakai **Shadcn/UI + Radix + TanStack Table** | **Salah.** Admin = Astro components + Tailwind + island Preact (`src/components/admin/*.tsx`). |
| **Cloudinary Media Library Widget** untuk upload/pick | **Salah.** Upload custom: `multiple` + drag&drop, paralel maks 3, signature sekali per batch, progress + error per file. |
| Icon public Material Symbols, **admin Lucide React** | **Salah.** Sejak Fase A: public memakai **inline SVG** (`Icon.astro`), admin memakai SVG path inline di nav. Tidak ada icon font. |
| 10 project, 1 asset | **Salah.** 20 project: 15 published, 5 archived (per 2026-12-30). |

---

## 0.1b Hero Sorot (homepage) — 2026-12-10 (ARSIP)

Hero homepage sejak 2026-12-10 (menggantikan HeroAbstract, live deploy `8ea6f1bb`). Komponen `src/components/HeroSorot.astro` + `src/styles/hero-sorot.css`.
- **Panggung:** **matahari oranye** (2026-12-10, menggantikan abu-lavender `#acadb7` yang dinilai pemilik membosankan): latar krem `#efece5`, lingkaran oranye `#d9480f` di belakang sosok, **sengaja tidak bulat sempurna** (tepi goyah dan agak kasar lewat `mask` SVG diam di `.stage::before`; `min(96svh,62vw)`; layar tegak: terbit dari bawah, `min(140vw,76svh)`), judul tinta `#0e0e10`. Matahari **terbenam** selagi Chrollo terbakar (`--set` = progres bakar). **Latar teknis** di belakang matahari (referensi pemilik): penggaris di tepi atas, kisi tipis 4×3 (garis tegak berhenti di 2/3 tinggi agar tidak memotong teks bawah; layar tegak 2 kolom, garis datar di 40% dan 80%), tiga petak arsiran miring, butiran kertas. Semuanya lapisan `background` di `.stage` (tanpa elemen tambahan, tanpa teks atau angka hiasan). Tanpa navbar, tanpa tombol, tanpa suara di hero. **Kanan bawah** (rata kanan, penyeimbang katakana di kiri): peran "AI · Backend · Fullstack" Bricolage 24–34px + tagline 16–19px tinta penuh, "make it scale." oranye terang `#ff7a2e` di atas penanda tinta (pill gelap kecil) agar terbaca. Tanpa tautan atau penanda scroll di hero (Resume ada di navbar). HP dan layar tegak (`min-width:761px` + `max-aspect-ratio:5/4`) memberi blok ini alas gradien supaya tidak menimpa kemeja gelap.
- **Tipografi:** judul Bricolage 800, `letter-spacing -0.06em`, `min(19vw, 31svh)` (HP `min(19vw, 19svh)`), posisi lebih turun; potret `min(84svh,124vw)` (HP 74svh), **diam total** (tanpa animasi masuk/napas/parallax; hanya membuyar saat scroll); **Desktop:** "Software Engineer" rapat di belakang sosok + outline "Engineer" (`.name.front`, garis lewat filter SVG `#hs-line` — bukan `-webkit-text-stroke`, yang ikut menggambar kontur bertumpuk di dalam huruf —, z5) di depan badan, ikut membuyar saat scroll (dicoba celah "Soft · ware" dan "Engineer" di depan badan 2026-12-10, keduanya ditolak). **HP (≤760px):** kedua baris utuh di atas kepala (`top:11svh`), outline disembunyikan, katakana di kiri tepat di bawah judul, di samping kepala (di atas latar terang, bukan di atas kemeja). **Tablet tegak** (761px+ dan rasio ≤1:1): seperti HP, judul di atas kepala tanpa outline (potret 68svh). Katakana vertikal di kiri (juga pintu admin: tiga klik).
- **Sorot:** dua cutout bertumpuk; mask radial mengikuti kursor/jari, potret asli dilubangi di area yang sama. Quote Chrollo muncul di kiri bawah dengan garis oranye.
- **Scroll (275svh):** huruf membuyar → zoom ke wajah → potret berubah wujud jadi Chrollo lewat larutan noise dari wajah keluar, tepi oranye menyala + bara → latar senja ungu + quote → Chrollo terbakar dari atas ke bawah jadi serpihan ungu/emas/hitam yang terbang . Hero tidak bisa "nyangkut" di tengah: sedikit scroll turun → seluruh urutan diputar otomatis sampai section profil tepat di bawah navbar; sedikit naik dari situ → diputar mundur kembali ke atas (tanpa lembar profil di hero).
- **Reduced motion:** tanpa animasi dan tanpa snap otomatis; hero setinggi satu layar.

## 0.2 Hero Abstract (arsip, tidak dirender) — 2026-11-21

Sampai 2026-12-10 homepage memakai **HeroAbstract** (`src/components/HeroAbstract.astro`), bukan hero Cold Steel biasa.

- **Full-bleed gelap** `#080907`; `Software Engineer` sebagai **h1 besar dua baris**, `Keep it simple, make it scale.` sebagai **subtext kecil memakai Public Sans**; copy desktop `top: 35%` (setara bahu); **foto cutout di tengah**, app window GIS Sentry di kanan (`top: 30%`, sejajar mulut). Tanpa CTA, tanpa stiker, label app dihapus.
- **Tablet/mobile ≤980px:** hero `100svh` + `100dvh` (fallback), margin bawah diisi `box-shadow` ink agar browser bar tidak memperlihatkan celah cream; portrait mengisi row `1fr` (`object-fit: cover`); app satu grid cell dengan portrait, menempel **kanan-bawah**; copy di dasar; tidak ada section kedua di layar pertama. ≤640px app `150px`, margin 8px. **≤640px marquee bawah disembunyikan** (running text tidak muncul di mobile) dan copy memakai `padding: 12px 0 max(40px, env(safe-area-inset-bottom))` + jarak tagline 20px supaya headline/tagline punya ruang napas dan tidak menempel ke tepi bawah viewport.
- Unsur poster: panel merah trapezoid, garis lime diagonal, kata `SCALE` outline, grid/crosshair, noise, marquee dengan pemisah **diamond persegi** + `AI APPLICATION ENGINEER`, entrance animation, app float.
- **Spotlight foto (2026-11-22):** foto asli tampil **penuh dan berwarna sejak awal**. Saat kursor menyorot area foto, **blob lembut** (bukan lingkaran keras) mengikuti pointer dan membuka easter egg **potret Rengoku** (`public/images/rengoku.webp`) di dalamnya.
  - Hanya aktif dengan JS + `(min-width: 981px)` + `(hover: hover) and (pointer: fine)`; class `is-spot-ready`/`is-spotting` dipasang di `#hero`.
  - Tanpa JS, touch/mobile, dan `prefers-reduced-motion` → lapisan Rengoku tetap tersembunyi; **foto asli tetap tampil**.
  - Reveal memakai `mask-image: url('/images/reveal-blob.png')` (soft blob 400×440, dipakai pada `mask-size: 320px 360px`) + `mask-position` yang dihitung dari `--hero-spot-x/y`. Tidak ada ring/lensa, jadi native cursor tetap terlihat.
  - Tracking pointer memakai satu `requestAnimationFrame`; jangan menambah listener `pointermove` kedua.
  - Area interaksi memakai bounding box **foto asli** yang diinset 12% horizontal / 5% vertikal supaya blob tidak aktif di ruang transparan cutout.
  - **Rengoku disejajarkan 1:1** ke kanvas 3:4 yang sama dengan foto: dari cutout **full-body** 900×1200, aset diskalakan **0.9×** lalu ditempatkan di `(23px, 127px)`. Paha/kaki di bawah tangan **tetap ikut** (hanya ~7px paling bawah yang terpotong) — jangan crop di tangan.
  - **Quote + SFX:** tiga quote (Inggris + Jepang) — `心を燃やせ / Set your heart ablaze.`, `胸を張って生きろ / Live with your head held high.`, `炎柱・煉獄杏寿郎 / I am the Flame Hashira, Kyojuro Rengoku.` Dipilih dengan **shuffle bag**: semua muncul sebelum ada yang diulang, dan tidak ada quote yang sama dua kali berturut-turut.
  - Quote muncul setelah **dwell 160ms** (cursor yang cuma lewat tidak memicu), di **kolom kiri bawah** (di bawah tagline, area hitam) — bukan menutupi badan foto — lalu fade out saat kursor keluar. Diamond lime menjadi penanda di **kiri baris Jepang** (bukan di atas). Audio `public/audio/fire-whoosh.mp3` (Mixkit “Fire woosh”, 2.14s, 48kHz stereo, ~67 KB, Mixkit Free License) diputar **maksimal sekali per 1.2s**, volume 0.32.
  - SFX **default OFF** setiap load. Tombol `SFX OFF/ON` di kanan-atas portrait (desktop) adalah gesture untuk membuka audio; saat ON ia memutar preview, lalu hover berikutnya memutar whoosh. Tanpa klik, reveal tetap visual-only. Mobile/no-JS/`prefers-reduced-motion` tidak menampilkan quote atau tombol SFX.
  - **Gutter mobile:** `Layout` memberi class `page-home` pada `<html>` saat `bareHero`; `global.css` memakai gradient `#080907` 0–`calc(100svh/100dvh + var(--hero-bottom-gap))` → `--color-background` setelahnya untuk menutup gutter scrollbar ±4px di kanan hero, termasuk kotak cream di sudut kanan-bawah dan strip di samping margin hero. `--hero-bottom-gap` didefinisikan di `:root` (3rem / 3.5rem / 5rem) agar gradient, margin, dan box-shadow selalu sinkron. `.hero-grid` memakai `background-position: -1px 0` agar garis grid tidak jatuh di tepi kiri dan terlihat seperti celah putih. Margin bawah hero diisi `box-shadow` ink di ≤980px supaya browser bar tidak memperlihatkan celah cream. Jangan terapkan gradient ini ke halaman lain—halaman non-home harus tetap cream di gutter.
- **Pintu admin tersembunyi (2026-12-06):** tiga klik/ketuk cepat pada jendela app GIS Sentry (`.hero-app-frame`) membuka `/admin`. Hitungan dibuat sendiri (3 klik ≤700 ms antar-klik, geser ≤40 px), bukan `event.detail`, supaya triple-**tap** di ponsel juga jalan. Wrapper `.hero-app-wrap` tetap `pointer-events: none`; hanya frame yang `pointer-events: auto` + `user-select: none` + `touch-action: manipulation`. Umpan balik: label bar jadi `gis-sentry / admin` + titik LIVE menyala, lalu navigasi setelah ±260 ms (langsung bila `prefers-reduced-motion`). Skrip ini **terpisah** dari blok spotlight (spotlight berhenti di ponsel; ini tidak). Hanya navigasi: middleware tetap mengarahkan yang belum login ke `/admin/login?redirect=%2Fadmin`. Frame tidak ikut urutan tab dan tanpa hint; `/admin` tetap bisa diketik langsung.
- Subtext memakai **Public Sans**; Instrument Serif tidak dipakai (preload/font-face dihapus).
- Foto: varian `ridwan-cutout-720.webp` (54 KB) / `ridwan-cutout-900.webp` (74 KB) / `ridwan-cutout.webp` (123 KB) + `ridwan-cutout.png` fallback; `Layout` memakai preload `imagesrcset`/`imagesizes`. App GIS memakai `srcset` Cloudinary `w_480/800/1200` + `fetchpriority="low"`. Easter egg: `public/images/rengoku.webp` (900×1200, ~67 KB, cutout **full-body** transparan yang sudah diskalakan/disejajarkan dengan foto) dimuat **on-demand** saat spotlight desktop aktif; `public/images/reveal-blob.png` (soft mask 400×440) hanya di-declare di media desktop; `public/audio/fire-whoosh.mp3` (~67 KB, Mixkit “Fire woosh”).
- **Tidak ada top navbar di hero.** Navbar lama (kotak rounded, bukan pill) muncul setelah **70% tinggi `#hero`** discroll. Gate: `data-nav-gate` di `Navbar`, CSS di `global.css`, `syncNav()`; `Layout` menerima `gateNav` + `bareHero`.
- Section di bawah hero **tidak berubah** dan tetap memakai container Cold Steel (`max-w-7xl`, `pt-0` hanya untuk homepage lewat `bareHero`).
- Ini **pengecualian yang disengaja** terhadap aturan “tanpa gradient/glow/band gelap” dan hero 7/5. Jangan menyalin gaya ini ke halaman lain.
- Globe lama **tidak dipakai lagi di homepage**; `HeroGlobe` masih ada di repo tetapi tidak di-render.

## 0.3 Landing terang + motion GSAP (Fase 1) — 2026-12-06

Hero tetap poster gelap (tidak diubah). Bagian di bawahnya tetap **kertas terang**, tetapi memakai bahasa visual hero. **Isi tidak berubah**: teks, urutan section, dan data admin sama.

- **Sambungan hero → kertas:** spec strip diawali garis `signal` 6px (`[data-spec-rule]`) yang ditarik `scaleX` mengikuti scroll (`scrub: true`).
- **Spec strip:** nilai memakai Bricolage `clamp(1.1rem, 6vw, 1.4rem)` di ponsel → `clamp(1.4rem, 1.9vw, 1.8rem)` ≥640px; label mono 12px; tanda crosshair `+` (`.land-cross`) di persimpangan garis. Tablet: 2 kolom + kontak satu baris penuh; ≥1024px: `1fr 1fr 1.4fr` supaya email tidak patah.
- **Judul section** (`.land-head` / `.land-title`): Bricolage 600 `clamp(3rem, 8.4vw, 6rem)`, tracking −0.04em, garis bawah tinta 1px, **stabilo lime** `#c8ff3d` di belakang teks (`.land-hl`, background 0.3em). Tautan kanan `.land-link` (mono 12px, `signal-strong`, target 44px).
- **Featured Projects:** tetap **ProjectLedger** (baris kecil seperti semula). Plat besar + distorsi OGL sempat dicoba lalu **dibatalkan** atas permintaan.
- **Tech Stack:** per kategori satu baris (`.stack-row`): nama kategori Bricolage di kiri (4/12), item ikon 22px + label 16px di kanan (8/12); crosshair di tepi bawah tiap baris; ikon → `signal` saat hover.
- **GitHub:** judul memakai `.land-title`; heatmap tidak berubah.
- **Footer:** kotak pill (`bg-surface rounded-md border`) dihapus; garis atas tinta di dalam container.

**Motion** (`src/scripts/landing-motion.ts`, dimuat dari `index.astro`):
- **GSAP 3.15 + ScrollTrigger + SplitText** (semua plugin gratis). Dimuat lewat dynamic import setelah `load` + idle, jadi tidak bersaing dengan LCP foto hero. ±50 KB gzip, hanya di `/`.
- Judul: huruf naik dari mask per kata (`type: 'words,chars'`, `mask: 'words'`, kata `white-space: nowrap` supaya tidak patah di tengah), lalu stabilo disapu (`backgroundSize 0% → 100%`). Spec: nilai tersingkap `clipPath`. Tech Stack: crosshair berputar masuk + item menyusul per baris. GitHub: heatmap tersapu `clip-path` dari minggu terbaru (satu tween, bukan per sel). Marquee hero: `playbackRate` naik mengikuti kecepatan scroll.
- **Scroll native** — tanpa Lenis/smooth scroll (dicoba, dibatalkan karena terasa telat merespons).
- Tanpa JS, `prefers-reduced-motion`, atau modul gagal dimuat → tidak ada keadaan awal tersembunyi; semua konten tetap terlihat. Skrip hanya menambah keadaan awal saat animasinya benar-benar jalan.

## 0.4 /projects + /about memakai bahasa landing (Fase 2) — 2026-12-06

Isi tetap sama (teks, urutan, data). Yang berubah hanya tata letak dan motion.

- **`PageHeader`:** H1 memakai `.land-title` + stabilo lime, deskripsi di bawahnya. Intro layar pertama memakai **CSS murni** (`.land-intro`: clip-path + naik, stabilo disapu; `.land-intro-fade`), bukan GSAP: H1 langsung dilukis sehingga LCP tidak menunggu unduhan JS, dan tetap jalan tanpa JS. Reduced motion & print: diam.
- **`SectionHeader`:** `.land-head` + `.land-title.land-title-sub` (`clamp(2.25rem, 5vw, 3.75rem)`) + stabilo; meta tetap mono di kanan.
- **`ProjectLedger variant="archive"`** (khusus `/projects`; homepage tetap `compact`): banner 16:9 dari `previewSrcset` (192px, 224px di ≥1280px; di ponsel **selebar layar di atas judul**, project tanpa gambar tidak menampilkan kotaknya), **kalimat pertama deskripsi** di bawah judul (maks 3 baris), kolom peran mulai ≥1024px dan stack mulai ≥1280px, tanpa ImageTrail karena menutup deskripsi, judul `2xl → 2rem`. Saat hover (pointer presisi) atau `focus-visible`, baris berubah jadi tinta: judul kertas, sub `#c9cbc2`, nomor lime. Baris masuk bergantian lewat animasi CSS (`.ledger-enter`, delay `--i`), jadi **`/projects` tidak memuat GSAP sama sekali**.
- **`/about` meta header:** gaya spec strip, yaitu 2×2, garis tinta atas-bawah, label mono 12px, nilai Bricolage `clamp(1.15rem, 2vw, 1.5rem)`, crosshair di persimpangan; masuk lewat `.land-intro-fade` (CSS).
- **`/about` Pengalaman:** garis tinta vertikal 2px di kiri (`[data-exp-line]`) tergambar `scaleY` mengikuti scroll (`scrub: true`). Tiap peran punya penanda kotak 10px (jadi `signal` saat hover). Jabatan memakai Bricolage `clamp(1.4rem, 2.6vw, 2rem)`, periode tetap mono.
- **Pendidikan / Sertifikasi / Volunteering:** garis bawah tinta + crosshair di sudut kiri bawah, judul kartu Bricolage `clamp(1.25rem, 2vw, 1.6rem)`. Item masuk bergantian (`[data-item]`).
- **Motion bersama:** `src/scripts/motion.ts` (`runMotion`, `inView`, `animateTitles`, `animateValues`, `animateBatch`, `animateCrosses`) dipakai landing dan `/about`. GSAP selalu dimuat setelah `load` + idle. Elemen yang **sudah terlihat** saat GSAP siap dilewati (`inView`), jadi tidak ada kedip tampil → hilang → muncul; garis pengalaman hanya digambar kalau daftarnya masih di bawah layar.
- **Tidak dibuat:** header kolom ledger yang sticky, karena bertabrakan dengan navbar floating.

## 0.5 Hero lebih besar + performa — 2026-12-06

- **Headline hero** `Software Engineer` diperbesar: desktop `clamp(4.4rem, 7.2vw, 8rem)` (±104px di 1440, dulu 86px), ≤1180px `clamp(3.4rem, 6vw, 5.2rem)`, ≤980px `clamp(3.6rem, 9.6vw, 5.6rem)`, ≤640px `clamp(3.4rem, 16vw, 4.8rem)`. Kolom copy desktop `min(40vw, 600px)`. Di 1440 baris terpanjang berakhir ±27px sebelum bidang oranye portrait.
- **Noise hero:** SVG `feTurbulence` kini tile 160px berulang (`background-size: 160px`). Sebelumnya filter dihitung untuk seluruh hero: Lighthouse mobile mencatat satu long task ±2,2 detik (TBT 1,58 detik, skor 61).
- **Marquee hero:** tanpa `backdrop-filter` (latar `rgba(8,9,7,0.8)`); animasi CSS + ticker kecepatan scroll **dijeda saat hero tidak terlihat** (IntersectionObserver), jadi tidak ada kerja per frame setelah hero lewat.
- **CSS di-inline** (`build.inlineStylesheets: 'always'`): tanpa request CSS render-blocking; FCP homepage mobile ±2,4–3,1 → ±1,9–2,2 dtk.
- **Heatmap GitHub:** satu tween `clip-path`, bukan ±370 tween per sel (long task setup ±280 ms di ponsel).
- **Font:** preload hanya Bricolage + Public Sans; JetBrains Mono dimuat biasa lewat `@font-face` (tidak berebut bandwidth dengan foto hero/H1). File `instrument-serif-italic.woff2` yang tidak dipakai dihapus.

## 0.6 Tab kategori di /projects — 2026-12-12

- Tab **All · Professional · Client · Exploration · College** (label + jumlah), satu baris dengan jumlah proyek di kanan; label "Arsip" dihapus. Gaya: mono kapital 12px, kotak bergaris; aktif = bidang tinta. Ponsel: grid rata kiri-kanan, 3 tombol di baris atas dan 2 di bawah, jumlah proyek di bawahnya; di bawah 340px angka dalam tombol disembunyikan.
- Pagination 10 per halaman (← 1 2 →) untuk semua tab; nomor urut berlanjut antar halaman; `?halaman=2`. Tersembunyi kalau hanya satu halaman.
- Filter di browser (`src/scripts/category-tabs.ts`); nomor urut dan jumlah proyek dihitung ulang per tab; `?kategori=client` bisa dibagikan. Tanpa JS tab tersembunyi dan semua project tampil. Kategori tanpa project tidak punya tab.

---

## 0.7 Scrollbar — 2026-12-12

Garis tinta 4px tanpa panah dan tanpa lintasan; hover/seret jadi oranye (`--color-signal`) 6px. `scrollbar-width`/`scrollbar-color` hanya di dalam `@supports not selector(::-webkit-scrollbar)` (Firefox), karena di Chrome/Edge keduanya mematikan gaya `::-webkit-scrollbar`.

---

## 0.8 Garis deskripsi /projects — 2026-12-27

Deskripsi di bawah judul `/projects` diapit garis tinta 1px atas dan bawah (`PageHeader ruled`), selebar garis filter. Hanya di sini: pemilik menolak bingkai di semua halaman.

---

## 1. Design tokens (aktual)

```css
@theme {
  /* Warna — "Cold Steel": putih netral, tinta, satu aksen orange. Tanpa olive. */
  --color-background:        #F8F7F4;  /* page */
  --color-on-background:     #14160F;  /* ink — 17.0:1 */
  --color-on-surface-variant:#5A5E4E;  /* 6.2:1 */
  --color-surface:           #F1F2EC;
  --color-surface-hover:     #EAECE4;
  --color-outline:           #D5D8CD;
  --color-outline-strong:    #BFC4B4;
  --color-accent:            #14160F;  /* struktur netral (nama lama) */
  --color-accent-hover:      #2A2C24;
  --color-accent-soft:       #C9CBC2;  /* abu terang di atas field gelap */
  --color-signal:            #D9480F;  /* orange vivid — border/ikon/teks besar, 4.0:1 */
  --color-signal-hover:      #9A3309;  /* hover fill; putih 7.36:1 */
  --color-signal-strong:     #C2410C;  /* teks kecil & fill CTA; 4.83:1, putih 5.18:1 */
  --color-success:           #1F6B43;
  --color-warning:           #8A5A14;
  --color-error:             #9B2C1F;

  /* Tipografi (self-hosted, latin subset) */
  --font-sans:    "Public Sans";
  --font-heading: "Bricolage Grotesque";  /* otomatis untuk h1–h3 */
  --font-mono:    "JetBrains Mono";
}
```

**Satu aksen.** Putih netral, tinta, dan orange. Olive dihapus karena sulit ditempatkan: ia tidak cukup netral untuk struktur dan tidak cukup kuat untuk menjadi aksen. `accent` sekarang hanyalah nama lama untuk struktur netral (ink); satu-satunya warna kromatik adalah `signal`.

- Orange punya dua nilai: `signal` `#D9480F` (vivid) untuk border 6px, progress, ikon, dan teks display ≥24px; `signal-strong` `#C2410C` untuk teks kecil dan fill CTA.
- **Kontras:** ink 17.0:1, muted 6.2:1, `signal-strong` 4.83:1, putih di atas `signal-strong` 5.18:1. `signal` vivid hanya 4.01:1 → jangan untuk teks kecil atau tombol; putih di atasnya 4.30:1 (gagal 4.5).
- **Bidang gelap:** homepage tidak punya band besar; globe adalah satu-satunya massa gelap. Untuk section baru, maksimal satu bidang gelap per halaman.
- **Radius:** kartu `rounded-lg` (8px), badge/tombol `rounded` (4px) / `rounded-md` (6px). Tidak ada `rounded-full` pada kartu.
- **Shadow:** tidak dipakai di kartu public. Pemisah = border 1px, bukan bayangan.
- **Surface:** solid. Tidak ada `backdrop-blur` di kartu. Blur hanya dipakai di **navbar public** dan **overlay lightbox** (intentional).
- **Layout:** container `max-w-7xl`, padding `px-6 md:px-12`, `main` punya `pt-24 md:pt-28`.
- **Admin:** permukaan tajam — tanpa `rounded-*`, tanpa blur, transisi 150ms (color/opacity), tanpa hover translate.

### 1.1 Tipografi — kondisi aktual (Fase A, 2026-11-15)

| Peran | Font | Ukuran di kode | Catatan |
|---|---|---|---|
| Display hero | Bricolage Grotesque 500 | `clamp(3rem,13.5vw,4.75rem)` | dipakai di `/` |
| Section heading | Bricolage Grotesque 500 | `text-3xl` | `text-wrap: balance` |
| Body | Public Sans 400/500 | 13–15px | `text-wrap: pretty`; `text-justify` sudah dihapus |
| Meta/label | JetBrains Mono 600/700 | **≥ 12px** | floor 11–12px; 8–10px sudah dihapus |

- Font di-self-host di `/public/fonts` (3 file varian, ~97 KB total), di-preload dari `Layout.astro`.
- Material Symbols **dihapus** dari public → ikon inline SVG (`src/components/Icon.astro`), dekoratif `aria-hidden`.

---

## 2. Public site — inventaris aktual

| Route | Komponen | JS yang dimuat | Catatan |
|---|---|---|---|
| `/` | **Arsip, lihat §0.0.** HeroSorot (§0.1b; kolom berikut masih mencatat HeroAbstract lama), spec strip (Based in/Fokus/Kontak), ProjectLedger, Tech Stack, **GitHubActivity** | hero entrance/marquee/app float + nav gate 70% + **ClickSpark** SFX (Preact, desktop); spec strip/GitHub tetap | hero full-bleed; cutout portrait + app GIS Sentry; globe tidak dimuat. Spec strip memakai **Fokus: FE · BE · AI · Mobile**; value Based in/Fokus disamakan dengan email (**13px mobile / 15px desktop**). Tech Stack: ikon brand 18px + label 13px (5 kategori; **Language** baris penuh `md:col-span-2` dengan 6 item di `md:grid-cols-3 lg:grid-cols-6`, 4 kategori lain 2×2); tanpa label jumlah kategori; hover ikon ke signal. Heatmap 12 bulan: 5 langkah abu + orange hanya level tertinggi; month labels; **tanpa summary total dan tanpa legend Sedikit/Banyak**; mobile scroll horizontal mulai minggu terbaru + mask fade, hint “Geser” tetap |
| `/about` | **Record ledger**: pengalaman berindeks; pendidikan/sertifikasi/volunteering grid hairline 2 kolom; header meta plate dari stats profil | reveal (satu per section) | tanpa kartu, gradient, icon chip; section full-width bertumpuk, bukan grid 8/4 |
| `/projects` | **ProjectLedger `archive`** (indeks + banner 16:9 + judul + kalimat pertama deskripsi + peran ≥1024px + stack 2 item `+N` ≥1280px; placeholder `—` di ≥768px untuk tanpa cover) | animasi masuk per baris (CSS) | ImageTrail hanya di homepage; detail stack lengkap di halaman project |
| `/projects/[id]` | Case study, **karya sebelum teks**: tautan Arsip proyek → banner 16:9 (cover → gambar galeri landscape pertama; tanpa reveal; selebar layar di ponsel) → **pengantar** (H1 `clamp(1.5rem,2.5vw,2rem)`, tanpa banner `clamp(2.5rem,6.5vw,4.25rem)`; kalimat pertama `description` jadi pembuka Bricolage `clamp(1.25rem,2vw,1.625rem)`; tombol utama = tautan pertama di admin, tombol garis = tautan aplikasi kedua yang bukan API; sisa deskripsi di kolom kanan) → **galeri** di pita `surface-hover` selebar layar (`.full-band`), kartu 34rem (ponsel 24rem, lebar maks 82vw), menerus sampai tepi kanan → **narasi** 17px/65ch di kiri + **fakta** (Peran, Stack, tautan per kelompok) lengket di kanan → Sorotan dua kolom → proyek berikutnya. Tanpa narasi: Sorotan mengisi kolom kiri. Tanpa narasi dan sorotan: fakta berjajar. Ponsel: fakta sebelum narasi. Pemisah = jarak dan ukuran judul; garis tinta hanya sebelum Sorotan dan proyek berikutnya | slider + lightbox | tanpa galeri = tanpa pita dan tanpa lightbox; OG jatuh ke `/og.png` |
| `/preview/*` | sama dengan detail + banner draft | login wajib | guard middleware |
| `/sitemap.xml` | route SSR | — | cache 60s |
| 404 | halaman khusus (`src/pages/404.astro`) | — | `noindex`, tautan ke beranda + arsip |
| 500 | halaman khusus (`src/pages/500.astro`) | — | `noindex`, dipakai saat SSR/DB gagal |

### 2.1 Status gap (diperbarui setelah Fase A)

Sudah diperbaiki:
- ✅ `meta description`, OG/Twitter card, `canonical`, `theme-color` (`Layout.astro`).
- ✅ Canonical hanya dirender untuk halaman indexable; 404/500/preview tidak punya canonical.
- ✅ Halaman 500 khusus (SSR/DB gagal) dengan `noindex`.
- ✅ OG image: `/og.png` (statis, 1200×630) sebagai **default semua halaman**; per-project `c_fill,w_1200,h_630,g_auto` dari cover → gambar galeri pertama. Project tanpa gambar tetap punya `og:image` + `og:image:alt`.
- ✅ JSON-LD `Person` di homepage.
- ✅ Halaman 404 khusus.
- ✅ `lang="id"`.
- ✅ `prefers-reduced-motion` untuk reveal, hero, spec-cell; rotasi globe berhenti total saat reduce.
- ✅ Reveal default terlihat tanpa JS (`html.js` gate + fallback `!important`).
- ✅ Ikon dekoratif `aria-hidden`, skip-link, `:focus-visible` global.
- ✅ Kontras teks (Lighthouse a11y 100 di 4 halaman publik).
- ✅ Hover preview di ledger (desktop, `hover: hover`, `previewImage` w_480).
- ✅ Navigasi tanpa JS (`<noscript>`), focus trap menu & lightbox, `inert` background, bfcache reset.
- ✅ URL trailing slash → 301; cache halaman mati di dev.

Belum:
- ~~Cover image project (0/13)~~ — per 2026-12-30 cover terpasang di semua 15 project published (dari 20, kurang `gaspol-steam` yang diarsipkan) (query baca-saja); OG per-project tetap jatuh ke gambar galeri pertama bila suatu project belum punya cover.
- ~~`/preview/portfolio/[slug]` layout lama~~ — selesai 2026-12-06 (deploy `0d72a706`): preview memakai `ProjectDetail.astro` + `ProjectLightbox.astro` yang sama dengan halaman publik.

### 2.2 Menulis case study (tanpa block editor)

Isi `longDescription` di `/admin/portfolio/[id]`. Parser di `src/pages/projects/[id].astro` memecah teks pada baris yang diawali `## `:

```
Konteks singkat tanpa heading (opsional).

## Masalah
Satu paragraf.

## Keputusan
Trade-off yang diambil, bukan daftar fitur.

## Hasil
Angka atau perubahan yang bisa diverifikasi.
```

- Tanpa `##` → tetap tampil sebagai satu bagian "Ringkasan" (fallback aman).
- `longDescription` kosong → tidak ada bagian narasi; `description` sudah tampil di header, jadi jangan dipakai lagi sebagai fallback.
- `## Hasil` terpisah dari blok **Sorotan** yang diambil dari `highlights`; jangan menduplikasi.
- Paragraf dipisah baris kosong; tidak ada Markdown lain (bold/list) yang dirender.

---

## 3. Admin panel — konvensi aktual

- **Layout:** sidebar desktop (collapsible, state `localStorage['admin-sidebar']`), drawer di mobile, header + toast.
- **Form:** Astro + fetch JSON ke `/admin/api/*`. Login memakai `fetch` ke `/api/auth/sign-in/email` (bukan native form POST).
- **Portfolio list:** tabel desktop + kartu ponsel server-rendered, tab status, **kolom cari** (judul/slug/role/teknologi, disaring di klien, `?q=`, hitungan "X dari N"), urutan: seret baris (desktop) atau **▲▼ di kartu** (ponsel); urutan hanya aktif saat filter "Semua" dan tidak sedang mencari. Hapus tanpa dialog konfirmasi: baris hilang dan toast **Urungkan** tampil 8 dtk (tidak ada halaman Sampah).
- **Asset manager** (`/admin/assets`, 2026-12-06): berhalaman 48/halaman (SSR, `?q=`, `?filter=unused`, `?page=`), thumbnail rasio asli (tanpa crop), nama file + dimensi + "dipakai: …" per gambar, tombol Hapus selalu terlihat (bukan hover-only, jadi jalan di layar sentuh), multi-upload + drag&drop + tempel (Ctrl+V). Asset yang masih dipakai project tidak bisa dipilih untuk hapus massal; hapus satuan → server 409, UI menanyakan ulang dengan daftar project lalu `?force=1` (hanya disembunyikan, file Cloudinary tetap). **Hapus asset yang tidak dipakai = permanen** (soft delete DB + objek Cloudinary dihapus, tidak bisa dikembalikan; konfirmasi menyebutnya). **Hapus massal** (Fase 2): kotak centang di tiap gambar, "Pilih yang belum dipakai", bilah aksi "Hapus permanen" yang melaporkan dihapus / dilewati (dipakai) / gagal hapus file.
- **Media Picker** (`MediaPicker.tsx` + `MediaLibrary.tsx`, island Preact `client:load`, hanya admin): menggantikan `AssetPicker.astro`. Galeri = daftar gambar terpilih saja (nomor urut, caption, alt, seret ⠿ atau tombol ◀ ▶, ★ jadikan cover, ✕ lepas); cover = satu slot + preview banner 16:9 dengan aturan situs (cover → foto landscape pertama galeri). Tombol "+ Tambah gambar"/"Pilih cover" membuka dialog pustaka: cari nama file, filter Semua / Belum dipakai / Terpilih, upload langsung (pilih, tarik, Ctrl+V) yang otomatis terpilih, Esc menutup dan fokus kembali ke tombol pembuka. Gaya sharp (tanpa rounded).
- **Form project:** penanda "Belum disimpan" di panel simpan, Ctrl/Cmd+S, peringatan `beforeunload` bila ada perubahan (`src/scripts/admin-form.ts`). Toast memakai `textContent` (pesan bisa memuat nama file/teks server).
- **Error per field (Fase 2):** server mengembalikan `{ error, issues, fields }` (pesan Indonesia, mis. "Link ke-2, URL: URL tidak valid"); pesan tampil merah di bawah field (`data-field` + `role="alert"`, `aria-invalid`), fokus ke field pertama, hilang saat field diedit. Slug ganda → 409 di field Slug. Ctrl+S dan tombol Simpan menjalankan `form.reportValidity()` dulu.
- **Editor Links** (`LinksEditor.tsx`): satu baris per link (label + URL), seret ⠿ atau ▲▼, ✕ hapus, link pertama berlabel "Tombol utama", baris setengah terisi ditandai dan tidak bisa disimpan, URL tanpa skema diberi `https://` saat blur. Kolom `icon` tidak dirender di situs mana pun, jadi tidak ada pemilihnya; nilai lama dipertahankan.
- **Tech stack** (`TagInput.tsx`): chip dengan Enter/koma/tempel daftar, Backspace menghapus terakhir, tanpa duplikat (tidak peka huruf besar), chip bisa diseret (urutan = urutan tampil), saran dari teknologi yang sudah dipakai project lain.
- **Narasi** (`NarrativeEditor.tsx`): tombol `## Masalah / Keputusan / Hasil / Bagian lain` menyisipkan judul di kursor, penghitung karakter (kuning ≥90%, merah di batas 5000), tab Tulis / Pratinjau memakai `parseNarrative` yang sama dengan situs (`src/lib/narrative.ts`).
- **Slug** terkunci di form edit (tombol Ubah + peringatan bahwa alamat lama mati); **Urutan** tidak ada lagi di form (diatur dengan seret di daftar project; project baru masuk paling akhir).
- **Dashboard "Perlu perhatian"** (Fase 3): kartu di bawah angka ringkas. Satu baris per project dengan penanda: merah = *Gambar hilang* / *Tanpa cover*, abu = *Tanpa galeri / narasi / link* (hanya project published). Tautan ringkas "N draft belum dipublish" dan "N gambar belum dipakai" di kepala kartu; lima baris pertama, sisanya di `<details>`.
- **Palet Ctrl/Cmd+K** (Fase 3): `<dialog>` modal di atas konten, kolom cari + daftar (Aksi, Halaman, Project; tanpa judul grup saat mengetik, label jenis di kanan), baris terpilih `bg-accent/10`. Tombol "Cari" (ikon kaca pembesar, `Ctrl K`/`⌘K` di ≥sm) di header untuk layar sentuh. ↑↓ pilih (berputar), Enter buka, Esc/klik latar tutup. Gaya sharp seperti panel admin lain.
- **Toast bertombol:** `window.toast(pesan, tipe, { action, duration })`; toast bertombol berhenti menghitung mundur saat disorot atau difokus.
- **Pintu admin tersembunyi:** tiga klik/ketuk cepat (≤700 ms, geser ≤40 px) pada jendela app GIS Sentry di hero homepage → `/admin` (lihat §0.2). Tanpa hint visual.
- **Preview:** `/preview/portfolio/[slug]` merender `ProjectDetail` + `ProjectLightbox` yang sama dengan `/projects/[id]` (diverifikasi: markup artikel dan lightbox identik), untuk draft/published/archived. Penanda "Preview · status · ← Kembali ke Edit" melayang di bawah supaya tata letak tidak bergeser. Wajib login.
- **Bukan** Shadcn/Radix/TanStack/Lucide. Jangan menambahkannya tanpa alasan kuat.

---

## 4. Aksesibilitas — kontrak

Sudah ada:
- `main` landmark, heading hierarkis, `alt` pada gambar galeri.
- `aria-label` pada tombol ikon (galeri, menu, lightbox).
- `lang="id"`, skip-link, `:focus-visible` global, semua ikon dekoratif `aria-hidden`.
- **Focus trap + `inert`** untuk menu mobile dan lightbox (F2): fokus masuk saat buka, Tab terkunci, Esc mengembalikan fokus, konten belakang tidak bisa difokus/klik.
- Kontras lolos (Lighthouse a11y 100 di seluruh halaman publik).
- Tanpa JavaScript: konten tetap terlihat dan nav mobile diganti `<noscript>`.
- **Globe aman tanpa WebGL**: semua jalur gagal (konteks tidak ada, renderer gagal, tekstur gagal, `webglcontextlost`) menyembunyikan globe (`data-failed`) tanpa error; konten hero tetap utuh.
- **Lightbox tidak dirender** saat project tanpa gambar, jadi tidak ada dialog kosong di DOM.

Sisa: tidak ada dari daftar ini; item baru harus mengikuti aturan yang sama.

---

## 5. Motion — aturan

Efek yang ada sekarang: hero `fadeSlideUp`, spotlight reveal foto hero, `.reveal` (kiri/kanan/belakang + stagger), `spec-cell` stagger, hover preview ledger, rotasi globe (desktop), slider galeri snap, lightbox, dan nav progress scroll-driven.

**Aturan baru:** maksimal **dua gesture signature per halaman** — satu *primary* (efek yang memberi karakter) + satu *micro* (detail pada kontrol yang sudah ada). Sisanya statis. Semua animasi harus:
- dihormati `prefers-reduced-motion` — globe **berhenti total** (bukan diperlambat) saat reduce aktif; render juga dijeda saat tab tidak terlihat,
- tidak menyembunyikan konten default,
- berjalan di compositor (transform/opacity), bukan layout.

### 5.1 Playfulness budget (M1)

Arah “Cold Steel with a Pulse”: mayoritas halaman tetap editorial; playfulness muncul sebagai kontras, bukan lapisan di semua section.

| Momen | Halaman | Efek | Runtime |
|---|---|---|---|
| **Fire** | `/` | ClickSpark pada tombol SFX (percikan api, tema Rengoku) | Preact compat, desktop only |
| **Steel** | `/` + `/projects` | ImageTrail pada hover ledger (2–3 screenshot proyek) | Preact compat, desktop only |

- React Bits yang membawa **GSAP/ScrollTrigger/motion** (ImageTrail asli, ScrollReveal, FadeContent, SplitText, CountUp) tidak dipakai sebagai komponen; ImageTrail di-port ke RAF. **Sejak 2026-12-06** GSAP + ScrollTrigger + SplitText dipakai langsung (tanpa React) untuk motion landing — lihat §0.3. Lenis, OGL, Three.js, dan Framer Motion tidak dipakai.
- Runtime React Bits memakai **Preact compat** (`react` → `preact/compat`), bukan React penuh: hasil ukur ClickSpark 10,7 KB gzip vs React 62,3 KB gzip.
- Island wajib `client:media="(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"` + fallback no-JS; mobile/reduced-motion tidak mengunduh runtime.
- Jangan menambah gesture baru di luar tabel ini tanpa memperbarui dokumen.

**Status revisi 2026-11-27:** **Fire** (ClickSpark di SFX) dan **Steel** (ImageTrail) tetap jalan. **Acak proyek dihapus** atas permintaan. Semua island hanya desktop + `prefers-reduced-motion: no-preference`; mobile 0 KB runtime.

### 5.2 Foundation M1

- H1 non-hero memakai utility `.page-title` (`clamp(2.75rem, 7vw, 4.25rem)`).
- `html { scroll-padding-top: 6rem }` agar anchor tidak tertutup navbar fixed.
- Tombol SFX minimal 24 px; `aria-label` selalu memuat teks terlihat (`SFX OFF/ON`).
- Menu mobile tidak memakai numbering `01/02/03`; label nav = “Projects”.
- `@media print` memaksa `.reveal`, `.spec-cell`, `.hero-enter` terlihat — print/PDF tidak boleh kosong.

---

## 6. Roadmap visual

Arah: **neo-minimalism / "clarity + one bold move"** — bukan neo-brutalism, bukan bento, bukan glass.
Palet menghindari klaster "cream + serif + terracotta": kertasnya putih netral `#F8F7F4` (bukan krem), hurufnya grotesque + mono (bukan serif), dan orange-nya vermilion `#D9480F`/`#C2410C` (bukan terracotta pudar). Hanya ada satu warna; orange tetap aksen, bukan latar halaman.

Sudah dikerjakan di Fase A:
1. ✅ Tipografi self-host + display Bricolage Grotesque; mono ≥ 12px.
2. ✅ Putih netral + tinta + satu aksen orange `#D9480F`/`#C2410C`. Verdigris dan olive dipensiunkan.
3. ✅ Ikon inline SVG, tanpa icon font.
4. ✅ Motion hygiene + reveal progressive.

Berikutnya (Fase B–D):
5. Halaman proyek → ledger berindeks (01–13) + hover preview, menggantikan carousel.
6. Hero asimetris 8/4 + "spec sheet"; globe hanya ≥1024px.
7. Template case study: cover paling atas (full-bleed hanya di ponsel), Konteks → Masalah → Trade-off → Hasil, next-project.
8. View Transitions + scroll-driven CSS native.
9. Grain/tactility via SVG `feTurbulence`.
10. Perf budget: JS < 60 KB di luar globe, galeri `srcset` (`w_480` tile / `w_1600` lightbox), OG image dinamis.

Sudah dikerjakan di Fase B:
5. ✅ Ledger 13 baris di `/projects` + 3 baris di homepage (ProjectLedger).
6. ✅ Hero asimetris (7/5) + spec strip; globe hanya ≥1024px, di-load saat idle.
8. ⚠️ `ClientRouter` + `view-transition-name` sempat dipasang, lalu **dilepas** karena `InvalidStateError` saat viewport mobile berubah; navigasi sekarang MPA biasa.
   - Browser surfaces: scrollbar, caret, selection, tabular numerals.

---

## 7. Decision log (dikoreksi)

| Tanggal | Keputusan | Status |
|---|---|---|
| 2024-11-11 | Shadcn/UI + Radix untuk admin | ❌ **dibatalkan** — admin dibangun dengan Astro components |
| 2024-11-11 | Cloudinary Media Library Widget | ❌ **dibatalkan** — upload custom + signed params |
| 2024-11-11 | Material Symbols public + Lucide admin | ⚠️ sebagian — Material Symbols dipakai di **keduanya** |
| 2026-11-11 | Editorial minimal: kertas hangat, satu aksen slate, radius 8px, tanpa blur di kartu | ✅ diterapkan |
| 2026-11-11 | Galeri slider Play Store + lightbox | ✅ diterapkan |
| 2026-11-11 | Public SSR + edge cache 60s (bukan prerender) | ✅ diterapkan |
| 2026-11-15 | Koreksi dokumen ini ke kondisi aktual + adopsi skill `impeccable` | ✅ |
| 2026-11-15 | **Fase A**: font self-host (Bricolage/Public Sans/JetBrains), palet mineral + verdigris, ikon inline SVG, reveal progressive, meta/OG/canonical, a11y 100 | ✅ |
| 2026-11-17 | **Pilot palette v1**: kertas olive tint, olive `#4F5638`, orange `#C2410C`. Ditolak — terbaca pucet karena kertas berwarna menyerap kedua aksen | ❌ |
| 2026-11-17 | **Cold Steel**: latar `#F8F7F4`, tinta `#14160F`, orange `#D9480F` (non-teks) + `#C2410C` (teks/CTA). **Olive dihapus** — sulit ditempatkan; band HowIBuild kembali ink + border 6px | ✅ |
| 2026-11-17 | **Landing cleanup**: atmosphere + mask globe dihapus (globe solid), Tech Stack jadi ikon brand + label kecil, Current Focus & HowIBuild dihapus, spec strip jadi 3 sel, footer memakai ikon sosial | ✅ |
| 2026-11-17 | **GitHub activity**: heatmap kontribusi 12 bulan di homepage setelah Tech Stack. Sumber endpoint publik GitHub (tanpa token), cache 6 jam, fail-open. Skala 5 langkah; orange hanya level tertinggi | ✅ |
| 2026-11-18 | **Tech Stack 5 kategori**: Language/Backend/Frontend/Cloud and Infrastructure/Architecture and Integrations. Language memakai baris penuh di grid 2 kolom (`md:col-span-2`); ikon brand diperluas 19 brand, konsep non-brand tetap SVG garis | ✅ |
| 2026-11-21 | **Hero Abstract final**: poster gelap full-bleed, h1 `Software Engineer` besar, tagline subtext kecil Public Sans, cutout portrait, app GIS Sentry, panel merah trapezoid, marquee diamond + `AI APPLICATION ENGINEER`; tanpa CTA/stiker/label app; mobile `100svh` full-bleed tanpa section kedua; navbar lama digate 70% hero. Section bawah tidak diubah | ✅ deploy `a46f210e` |
| 2026-11-22 | **Galeri rasio asli**: kartu slider memakai tinggi seragam + lebar mengikuti rasio gambar (`--gallery-card-h`), menggantikan tile `16/10 object-cover` yang memotong screenshot portrait. Navigasi prev/next dihitung per offset kartu | ✅ |
| 2026-11-22 | **Hero spotlight**: foto asli tampil penuh; blob mask lembut (bukan lingkaran, `reveal-blob.png`) mengikuti kursor dan membuka easter egg Rengoku **full-body** (paha/kaki ikut) yang sudah disejajarkan 1:1 dengan foto. Quote Inggris+Jepang (A/B/C) di **kolom kiri bawah** lewat shuffle bag + dwell 160ms; marker lime di kiri baris Jepang; hint dihapus. SFX Mixkit (`fire-whoosh.mp3`) default OFF, toggle di portrait, cooldown 1.2s. Tanpa JS/touch = hanya foto asli | ✅ deploy `ca3e50c4` |
| 2026-11-22 | **Mobile gutter**: `html.page-home` gradient ink `#080907` 0–`calc(100svh/100dvh + var(--hero-bottom-gap))` lalu cream menutup gutter scrollbar ±4px di kanan hero, sudut kanan-bawah, dan strip samping margin hero; `--hero-bottom-gap` di `:root` (3/3.5/5rem); `.hero-grid` digeser `-1px`; margin bawah hero diisi `box-shadow` ink di ≤980px; class hanya saat `bareHero` | ✅ deploy `edaa1fae` |
| 2026-11-25 | **Mobile marquee off + copy breathing room**: di ≤640px marquee/running text bawah disembunyikan, copy jadi penutup hero dengan `padding: 12px 0 max(40px, env(safe-area-inset-bottom))`, jarak tagline 20px. 641px+ (tablet/desktop) marquee tetap tampil | ✅ deploy `33faa70d` |
| 2026-11-26 | **UI Refresh M1 — foundation**: skala H1 `.page-title`, navbar tanpa numbering + label “Projects” + `aria-current`, `scroll-padding-top`, SFX target ≥24 px + label sesuai, print fallback reveal, `PageHeader` shared component. Runtime playful diputuskan **Preact compat** (ClickSpark 10,7 KB vs React 62,3 KB gzip). | ✅ belum deploy |
| 2026-11-26 | **UI Refresh M2 — `/about` “The Record”**: rewrite total; experience ledger berindeks, pendidikan/sertifikasi/volunteering grid hairline 2 kolom, header meta plate (Sejak/Peran/Proyek/Sertifikasi). Hapus Timeline, kartu `rounded-lg`, gradient, dot `rounded-full`, icon chip. `Timeline.astro` dihapus; `SectionHeader` + `Tag` ditambahkan. Mobile height 3351 → 2816 px. | ✅ belum deploy |
| 2026-11-26 | **UI Refresh M3 — `/projects` Archive that plays**: role column `13rem` + `line-clamp-2`, thumbnail 72×44 + placeholder, stack hanya ≥lg, reveal per grup, ImageTrail Preact (`ProjectTrail.tsx`, RAF tanpa GSAP) desktop-only, tombol “Acak proyek” (`ProjectShuffle.astro`). `@astrojs/preact` + `preact@10.28` + `compat:true`. Mobile tidak mengunduh Preact. | ✅ belum deploy |
| 2026-11-26 | **UI Refresh M4 — `/` Poster with a pulse**: ClickSpark Preact (`SfxSpark.tsx`) pada tombol SFX; spec strip jadi **Fokus: Backend · AI · Mobile**; Tech Stack ikon 18px/label 13px + hover signal; GitHub heatmap month labels, legend Sedikit/Banyak, mask fade mobile. | ✅ belum deploy |
| 2026-11-26 | **UI Refresh M5 — QA + performance**: QA 390/768/1440 (0 overflow, 0 error, 0 broken image), print/reduced-motion, 404/admin/sitemap. Lighthouse a11y/BP/SEO 100 di `/`, `/about`, `/projects`, `/projects/[id]`; performance **0.99**, **LCP 2.2 s**, CLS 0, TBT 0, total 228 KiB. Hero portrait responsif 720/900; app shot `srcset` + low priority; Rengoku lazy + mask desktop-only. | ✅ siap deploy |
| 2026-11-27 | **Revisi konten/UI**: homepage spec strip → **“Based in / Bandung, Indonesia”** (meta `/about` tetap **Aktif Sejak**); Fokus → **FE · BE · AI · Mobile**. Language hanya JS/TS/Golang/Python/Java/Rust (6 item, grid 3/6); Backend hanya Express/NestJS/Go Gin/FastAPI/Actix Web/Laravel. Count “0X ENTRI” di `/about` dihapus; H1 kembali **The Engineer Behind the Code**. **Acak proyek dihapus** (`ProjectShuffle.astro` dihapus). | ✅ live |
| 2026-11-27 | **Polish spec strip/GitHub**: value Based in/Fokus disamakan **13px mobile / 15px desktop** seperti email; label **“5 KATEGORI”** di Tech Stack dihapus; summary **“539 kontribusi…”** + legend **“Sedikit/Banyak”** di GitHub dihapus (hint “Geser” mobile tetap). | ✅ live `d3f644ef` |
| 2026-12-06 | **Header case study**: tautan = satu tombol + daftar ringkas selebar halaman (4 kolom bila lebih dari 6), deskripsi mengisi kolom 7/12, Peran/Stack di kanan; banner selalu horizontal 16:9 (cover → gambar galeri landscape pertama, tidak diulang di slider). Menggantikan daftar tautan vertikal di meta plate. | ✅ deploy `132824e1` |
| 2026-12-06 | **Landing Fase 1 — terang + GSAP**: isi tetap; spec strip skala besar + garis signal 6px + crosshair, judul section display + stabilo lime, Tech Stack per baris, footer tanpa pill. GSAP/ScrollTrigger/SplitText via dynamic import setelah load (membatalkan larangan GSAP di §5.1). Plat project besar + OGL dan smooth scroll Lenis dicoba lalu dibatalkan (ledger tetap; scroll native). | ✅ deploy (lihat HANDOFF) |
| 2026-12-06 | **Fase 2 — /projects + /about**: isi tetap; `PageHeader`/`SectionHeader` memakai judul landing + stabilo, `ProjectLedger variant="archive"` (baris lebih tinggi, hover jadi tinta), meta /about gaya spec strip, garis tinta pengalaman tergambar mengikuti scroll, kartu dengan crosshair. Motion dipindah ke `src/scripts/motion.ts` (bersama). Header kolom sticky tidak dibuat (bentrok navbar floating). | ✅ deploy (lihat HANDOFF) |
| 2026-12-06 | **Hero lebih besar + performa**: headline hero ±20% lebih besar; noise hero jadi tile 160px (hapus long task ±2 dtk di ponsel); marquee tanpa backdrop blur dan dijeda di luar layar; intro /about & /projects pakai CSS (LCP tidak menunggu GSAP, /projects tanpa GSAP); thumbnail ledger `c_fill 240×150`; preload font mono dilepas. | ✅ deploy (lihat HANDOFF) |
| 2026-12-06 | **Sinkron konten dengan CV**: spec strip *Based in* jadi **Subang, Indonesia** + catatan mono `.land-spec-note` “Siap relokasi & WFO di seluruh Indonesia” (signal-strong); Tech Stack 7 kategori (tambah **Data** dan **AI**; Spring Boot masuk Backend; AWS, CAG/KAG dihapus); ikon brand baru PostgreSQL, MySQL, Redis, Apache Kafka, MongoDB, Livewire (Simple Icons 16.39). Proyek unggulan zLedger, SELA, Aletheia. | ✅ deploy (lihat HANDOFF) |
| 2026-12-06 | **Footer + catatan relokasi**: footer tanpa ikon terminal `>_`; copyright dan tiap tautan sosial dibungkus kotak bersudut `border-outline-strong` (hover → tinta); “Built with Astro” hanya tampil ≥768px; di ponsel tautan kompak (32px, teks 11px, `flex-nowrap`) sehingga LinkedIn/GitHub/Instagram satu baris (dicek sampai 320px). Catatan spec strip jadi “open to relocation” huruf kecil 11px. Tech Stack tanpa TypeScript, Astro, Livewire, Tailwind CSS. | ✅ deploy (lihat HANDOFF) |
| 2026-12-10 | **Arah jadi Software Engineer + hero bisa ditindaklanjuti**: baris peran “AI Application Engineer” → “Backend · Fullstack · AI”; tambah satu baris kecil Projects · Resume · Scroll ↓ (merevisi “tanpa tombol” di hero: hanya tautan teks); alas gradien untuk layar tegak. Ditolak: koordinat, marquee, efek hover judul, panel terminal. | live, deploy `8ea6f1bb` |
| 2026-12-10 | **Matahari oranye**: pemilik menilai hero terlalu membosankan secara visual; dipilih dari tiga sketsa (panggung gelap, matahari oranye, sorot otomatis). Latar krem + lingkaran oranye, judul tinta lebih besar, outline lewat filter SVG, quote turun ke sudut kiri bawah, gutter ponsel ikut krem. Sorot otomatis tidak diambil: potret tetap diam. | live, deploy `8ea6f1bb` |
| 2026-12-10 | **Latar teknis hero**: pemilik memberi referensi (editorial/Swiss: kisi, arsiran, penggaris, butiran) untuk diikuti latarnya. Yang diambil hanya latar; panel spesifikasi, koordinat, dan angka besar tidak. | live, deploy `8ea6f1bb` |
| 2026-12-10 | **Rapikan hero (permintaan pemilik)**: hapus Projects · Resume · Scroll (membatalkan tautan di baris pertama hari ini; Resume tetap di navbar); urutan peran jadi “AI · Backend · Fullstack”; “Hunter × Hunter” → “HxH”; matahari dibuat tidak bulat sempurna; katakana ponsel dinaikkan ke bawah judul. | live, deploy `8ea6f1bb` |
| 2026-12-11 | **Tautan Saweria di footer**: “Traktir kopi” memakai bingkai tautan sosial dengan ikon cangkir (`Icon name="coffee"`) dan garis `signal` supaya menonjol, diletakkan di kelompok copyright (bukan di baris sosial) supaya donasi tidak bersaing dengan kontak kerja. Di bawah 768px footer jadi grid 1-2-2 (copyright; kopi + LinkedIn; GitHub + Instagram), menggantikan satu baris tautan sosial. Tombol yang sama juga melayang di kanan bawah, hanya saat hero (`#hero`) dan footer tidak terlihat. | live, deploy `8400b41b` |
| 2026-12-11 | **Tombol melayang Saweria dihapus** (keputusan pemilik): bersaing dengan “Hire Me” dan terkesan kurang serius untuk portofolio. Tautan footer dan grid 1-2-2 tetap. | live, deploy `52d5283b` |
| 2026-12-25 | **Banner di atas header** (`/projects/[id]`): banner pindah ke atas judul supaya terlihat utuh di layar pertama (1440×900); H1 diperkecil bila ada banner agar nama project tidak tampil dua kali sama besar; banner tanpa reveal; di ponsel selebar layar; garis bawah header dihapus (bagian berikutnya sudah bergaris). | live, deploy `8ef53c91` |
| 2026-12-25 | **Lima perbaikan bagian proyek**: banner besar di `/projects` (ponsel selebar layar), satu kalimat deskripsi per baris, blok *Sorotan* berjudul dan pindah ke atas galeri, keterangan gambar tampil di slider, banner di "Proyek berikutnya". ImageTrail dilepas dari `/projects`; homepage tetap. | live, deploy `8ef53c91` |
| 2026-12-25 | **Judul di bawah banner diperkecil** (`/projects/[id]`): 32–48px → 24–32px atas permintaan pemilik; project tanpa banner tetap memakai judul besar. | live, deploy `4ba4f08b` |
| 2026-12-25 | **Header proyek ditata ulang** (`/projects/[id]`): pemilik menilai bagian di bawah banner tidak jelas batas, kelompok, dan keseimbangannya. Pembagian 7/5 + baris tautan 4 kolom diganti satu sumbu dengan narasi dan tabel ringkas bergaris; tautan dikelompokkan menurut jenis. | live, deploy `ae3c5753` |
| 2026-12-25 | **Halaman proyek disusun ulang, galeri di atas** (`/projects/[id]`): pemilik menolak tabel ringkas dari header sebelumnya. Penyebab: ±3.400px teks kecil di antara banner dan galeri SELA, semua bagian setara. Dari dua purwarupa (A: pita galeri + fakta lengket di kanan; B: info lengket di kiri) pemilik memilih A. Referensi susunan: App Store (screenshot sebelum teks), Linear customers (pembuka besar). | live, deploy `9f452723` |
| 2026-12-27 | **Bingkai halaman** (beranda setelah hero, `/about`, `/projects`, 404, 500): pemilik menilai teks mengambang tanpa batas letak. Satu bingkai + garis baris dan kolom, bukan kotak per teks `/projects/[id]` tidak berubah. | dibatalkan pemilik di hari yang sama |
| 2026-12-27 | **Bingkai dilepas, garis hanya di deskripsi `/projects`** (§0.8): pemilik menilai bingkai di semua halaman berlebihan. | live, deploy `5ecfb93f` |
