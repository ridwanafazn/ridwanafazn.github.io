// src/lib/media-types.ts — tipe bersama pustaka gambar admin (server + island).
// Tanpa import server-only supaya aman dibundel ke client.

export interface MediaUsage {
  id: string;
  title: string;
}

/** Satu gambar di pustaka, bentuk yang dikirim API ke picker dan halaman Assets. */
export interface MediaAsset {
  id: string;
  publicId: string;
  name: string | null;
  width: number | null;
  height: number | null;
  bytes: number | null;
  format: string | null;
  createdAt: string;
  /** true bila asset sudah di-soft-delete tetapi masih dirujuk project. */
  deleted: boolean;
  /** Project (tidak terhapus) yang memakai gambar ini sebagai cover/galeri. */
  usedIn: MediaUsage[];
}

/** Item galeri project seperti disimpan di `portfolios.gallery`. */
export interface GalleryItem {
  assetId: string;
  caption?: string;
  alt?: string;
}
