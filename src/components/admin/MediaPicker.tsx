import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import type { GalleryItem, MediaAsset } from '../../lib/media-types';
import { captionFallback, displayName, fillUrl, isLandscape, thumbUrl } from '../../lib/media';
import MediaLibrary from './MediaLibrary';

/**
 * Cover + galeri project (island admin). Menggantikan AssetPicker.astro.
 *
 * Kontrak dengan form (gotcha 32): state awal = data tersimpan; `gallery` dan
 * `coverImageId` hanya ikut di FormData setelah diubah (input hidden `disabled`
 * selama belum disentuh), jadi simpan tanpa menyentuh media tidak menimpa apa pun.
 * Setiap perubahan mengirim event `media:change` (bubbling) untuk penanda
 * "belum disimpan".
 */

interface Props {
  cloudName: string;
  projectId?: string;
  initialCoverId: string | null;
  initialGallery: GalleryItem[];
  initialAssets: MediaAsset[];
}

type LibraryMode = 'gallery' | 'cover' | null;

const smallBtn =
  'border border-outline px-2 py-1 text-[11px] font-semibold text-on-surface-variant transition-colors duration-150 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-outline disabled:hover:text-on-surface-variant';
const fieldInput =
  'w-full border border-outline bg-background px-2 py-1.5 text-[11px] outline-none focus:border-accent';

export default function MediaPicker({
  cloudName,
  projectId,
  initialCoverId,
  initialGallery,
  initialAssets,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const mounted = useRef(false);

  const [known, setKnown] = useState<Record<string, MediaAsset>>(() =>
    Object.fromEntries(initialAssets.map((asset) => [asset.id, asset])),
  );
  const [coverId, setCoverId] = useState<string | null>(initialCoverId);
  const [gallery, setGallery] = useState<GalleryItem[]>(initialGallery);
  const [coverTouched, setCoverTouched] = useState(false);
  const [galleryTouched, setGalleryTouched] = useState(false);
  const [library, setLibrary] = useState<LibraryMode>(null);
  const [altOpen, setAltOpen] = useState<Record<string, boolean>>({});
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  // Beri tahu form (penanda "belum disimpan"); lewati render pertama.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    rootRef.current?.dispatchEvent(new CustomEvent('media:change', { bubbles: true }));
  }, [coverId, gallery]);

  const remember = (assets: MediaAsset[]) =>
    setKnown((prev) => {
      const next = { ...prev };
      for (const asset of assets) next[asset.id] = asset;
      return next;
    });

  const updateGallery = (change: (prev: GalleryItem[]) => GalleryItem[]) => {
    setGallery(change);
    setGalleryTouched(true);
  };

  const chooseCover = (id: string | null) => {
    setCoverId(id);
    setCoverTouched(true);
  };

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= gallery.length) return;
    updateGallery((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const toggleAsset = (asset: MediaAsset) => {
    remember([asset]);
    updateGallery((prev) =>
      prev.some((g) => g.assetId === asset.id)
        ? prev.filter((g) => g.assetId !== asset.id)
        : [...prev, { assetId: asset.id }],
    );
  };

  const onUploaded = (assets: MediaAsset[]) => {
    remember(assets);
    if (library === 'cover') {
      chooseCover(assets[0].id);
      closeLibrary();
      return;
    }
    updateGallery((prev) => [
      ...prev,
      ...assets.filter((a) => !prev.some((g) => g.assetId === a.id)).map((a) => ({ assetId: a.id })),
    ]);
  };

  const openLibrary = (mode: Exclude<LibraryMode, null>, event: Event) => {
    openerRef.current = event.currentTarget as HTMLElement;
    setLibrary(mode);
  };

  const closeLibrary = () => {
    setLibrary(null);
    // Kembalikan fokus ke tombol pembuka setelah dialog hilang.
    setTimeout(() => openerRef.current?.focus(), 0);
  };

  // Banner publik 16:9: cover → foto landscape pertama di galeri (aturan situs).
  const banner = useMemo(() => {
    const cover = coverId ? known[coverId] : undefined;
    if (cover && !cover.deleted) return { asset: cover, source: 'cover' as const };
    for (const item of gallery) {
      const asset = known[item.assetId];
      if (asset && !asset.deleted && isLandscape(asset)) return { asset, source: 'gallery' as const };
    }
    return null;
  }, [coverId, gallery, known]);

  const coverMissing = Boolean(coverId && (!known[coverId] || known[coverId].deleted));

  const serialized = JSON.stringify(
    gallery.map((g) => ({
      assetId: g.assetId,
      ...(g.caption?.trim() ? { caption: g.caption.trim() } : {}),
      ...(g.alt?.trim() ? { alt: g.alt.trim() } : {}),
    })),
  );

  return (
    <div
      ref={rootRef}
      class="space-y-7"
      // Enter di kolom teks tidak boleh men-submit form (menyimpan tanpa sengaja).
      onKeyDown={(event) => {
        const target = event.target as HTMLElement;
        if (event.key === 'Enter' && target.tagName === 'INPUT') event.preventDefault();
      }}
    >
      {/* `disabled` = tidak ikut FormData sampai pengguna mengubahnya. */}
      <input type="hidden" name="coverImageId" value={coverId ?? ''} disabled={!coverTouched} />
      <input type="hidden" name="gallery" value={serialized} disabled={!galleryTouched} />

      <section aria-labelledby="media-cover-title">
        <div class="mb-2 flex items-center justify-between gap-3">
          <h4 id="media-cover-title" class="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
            Cover &amp; banner
          </h4>
          <a href="/admin/assets" class="text-[11px] font-semibold text-accent hover:underline">
            Kelola asset →
          </a>
        </div>

        <div class="flex flex-col gap-4 sm:flex-row">
          <div class="aspect-video w-full shrink-0 border border-outline bg-surface-hover sm:w-72">
            {banner ? (
              <img
                src={fillUrl(cloudName, banner.asset.publicId)}
                alt=""
                class="h-full w-full object-cover"
              />
            ) : (
              <div class="grid h-full place-items-center px-4 text-center text-[11px] text-on-surface-variant">
                Belum ada banner
              </div>
            )}
          </div>

          <div class="min-w-0 flex-1 space-y-2">
            <p class="text-sm font-semibold text-on-background">
              {banner
                ? banner.source === 'cover'
                  ? `Cover: ${displayName(banner.asset)}`
                  : 'Banner otomatis dari galeri'
                : 'Belum ada banner'}
            </p>
            <p class="text-[11px] leading-relaxed text-on-surface-variant">
              {banner?.source === 'gallery'
                ? `Tanpa cover, situs memakai foto landscape pertama di galeri (${displayName(banner.asset)}). Foto itu tidak diulang di slider.`
                : 'Banner di halaman project berrasio 16:9: cover dulu, kalau kosong foto landscape pertama di galeri.'}
            </p>
            {coverMissing && (
              <p class="text-[11px] font-semibold text-error">
                Cover merujuk gambar yang sudah dihapus. Pilih cover baru atau hapus.
              </p>
            )}
            <div class="flex flex-wrap gap-2 pt-1">
              <button type="button" class={smallBtn} onClick={(event) => openLibrary('cover', event)}>
                {coverId ? 'Ganti cover' : 'Pilih cover'}
              </button>
              {coverId && (
                <button type="button" class={smallBtn} onClick={() => chooseCover(null)}>
                  Hapus cover
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="media-gallery-title">
        <div class="mb-2 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h4 id="media-gallery-title" class="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Galeri project · {gallery.length}
            </h4>
            <p class="mt-0.5 text-[11px] text-on-surface-variant">
              Seret ⠿ atau pakai tombol ◀ ▶ untuk mengurutkan. Caption kosong memakai nama file.
            </p>
          </div>
          <button
            type="button"
            class="bg-on-background px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-background"
            onClick={(event) => openLibrary('gallery', event)}
          >
            + Tambah gambar
          </button>
        </div>

        {gallery.length === 0 ? (
          <button
            type="button"
            onClick={(event) => openLibrary('gallery', event)}
            class="w-full border border-dashed border-outline p-8 text-center text-sm text-on-surface-variant transition-colors duration-150 hover:border-accent hover:text-accent"
          >
            Galeri masih kosong. Klik untuk memilih atau upload gambar.
          </button>
        ) : (
          <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {gallery.map((item, index) => {
              const asset = known[item.assetId];
              const missing = !asset || asset.deleted;
              const isCover = coverId === item.assetId;
              return (
                <li
                  key={item.assetId}
                  onDragOver={(event) => {
                    if (dragFrom === null) return;
                    event.preventDefault();
                    setDragOver(index);
                  }}
                  onDrop={(event) => {
                    if (dragFrom === null) return;
                    event.preventDefault();
                    move(dragFrom, index);
                    setDragFrom(null);
                    setDragOver(null);
                  }}
                  class={
                    'flex flex-col border bg-background transition-opacity duration-150 ' +
                    (dragFrom === index ? 'opacity-40 ' : '') +
                    (dragOver === index && dragFrom !== index
                      ? 'border-accent ring-2 ring-accent'
                      : 'border-outline')
                  }
                >
                  <div class="relative aspect-[4/3] bg-surface-hover">
                    {missing ? (
                      <div class="grid h-full place-items-center px-2 text-center text-[11px] font-semibold text-error">
                        Gambar sudah dihapus
                      </div>
                    ) : (
                      <img
                        src={thumbUrl(cloudName, asset.publicId)}
                        alt={item.alt || displayName(asset)}
                        loading="lazy"
                        decoding="async"
                        class="h-full w-full object-contain"
                      />
                    )}
                    <span class="absolute left-1.5 top-1.5 grid min-h-[1.25rem] min-w-[1.25rem] place-items-center bg-on-background px-1 text-[10px] font-bold text-background">
                      {index + 1}
                    </span>
                    {isCover && (
                      <span class="absolute bottom-1.5 left-1.5 bg-accent px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider text-white">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      aria-label={`Lepas gambar ${index + 1} dari galeri`}
                      title="Lepas dari galeri"
                      onClick={() => updateGallery((prev) => prev.filter((_, i) => i !== index))}
                      class="absolute right-1.5 top-1.5 grid h-6 w-6 place-items-center border border-outline bg-background text-xs font-bold text-on-surface-variant transition-colors duration-150 hover:border-error hover:text-error"
                    >
                      ✕
                    </button>
                  </div>

                  <div class="space-y-1.5 p-2">
                    <input
                      type="text"
                      value={item.caption ?? ''}
                      maxLength={200}
                      placeholder={asset ? captionFallback(asset) : 'Caption'}
                      aria-label={`Caption gambar ${index + 1}`}
                      onInput={(event) => {
                        const value = (event.target as HTMLInputElement).value;
                        updateGallery((prev) =>
                          prev.map((g, i) => (i === index ? { ...g, caption: value } : g)),
                        );
                      }}
                      class={fieldInput}
                    />
                    {altOpen[item.assetId] && (
                      <input
                        type="text"
                        value={item.alt ?? ''}
                        maxLength={200}
                        placeholder="Teks alternatif (alt)"
                        aria-label={`Alt gambar ${index + 1}`}
                        onInput={(event) => {
                          const value = (event.target as HTMLInputElement).value;
                          updateGallery((prev) =>
                            prev.map((g, i) => (i === index ? { ...g, alt: value } : g)),
                          );
                        }}
                        class={fieldInput}
                      />
                    )}
                    <div class="flex flex-wrap items-center gap-1">
                      <span
                        draggable
                        title="Seret untuk mengurutkan"
                        aria-hidden="true"
                        onDragStart={(event) => {
                          setDragFrom(index);
                          if (event.dataTransfer) {
                            event.dataTransfer.effectAllowed = 'move';
                            event.dataTransfer.setData('text/plain', String(index));
                            const card = (event.currentTarget as HTMLElement).closest('li');
                            if (card) event.dataTransfer.setDragImage(card, 16, 16);
                          }
                        }}
                        onDragEnd={() => {
                          setDragFrom(null);
                          setDragOver(null);
                        }}
                        class="grid h-7 w-7 cursor-grab select-none place-items-center border border-outline text-on-surface-variant active:cursor-grabbing"
                      >
                        ⠿
                      </span>
                      <button
                        type="button"
                        class={smallBtn}
                        disabled={index === 0}
                        aria-label={`Geser gambar ${index + 1} ke kiri`}
                        onClick={() => move(index, index - 1)}
                      >
                        ◀
                      </button>
                      <button
                        type="button"
                        class={smallBtn}
                        disabled={index === gallery.length - 1}
                        aria-label={`Geser gambar ${index + 1} ke kanan`}
                        onClick={() => move(index, index + 1)}
                      >
                        ▶
                      </button>
                      <button
                        type="button"
                        class={smallBtn}
                        aria-pressed={Boolean(altOpen[item.assetId])}
                        onClick={() => setAltOpen((prev) => ({ ...prev, [item.assetId]: !prev[item.assetId] }))}
                      >
                        Alt
                      </button>
                      <button
                        type="button"
                        class={smallBtn}
                        disabled={missing || isCover}
                        title="Jadikan cover"
                        aria-label={`Jadikan gambar ${index + 1} cover`}
                        onClick={() => chooseCover(item.assetId)}
                      >
                        ★
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {library && (
        <MediaLibrary
          cloudName={cloudName}
          mode={library}
          projectId={projectId}
          selectedIds={gallery.map((g) => g.assetId)}
          coverId={coverId}
          known={known}
          onToggle={toggleAsset}
          onPickCover={(asset) => {
            remember([asset]);
            chooseCover(asset.id);
            closeLibrary();
          }}
          onUploaded={onUploaded}
          onSeen={remember}
          onClose={closeLibrary}
        />
      )}
    </div>
  );
}
