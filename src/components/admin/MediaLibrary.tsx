import { useEffect, useRef, useState } from 'preact/hooks';
import type { MediaAsset } from '../../lib/media-types';
import {
  dimensionsLabel,
  displayName,
  formatBytes,
  readApiError,
  thumbUrl,
  uploadImages,
} from '../../lib/media';

/**
 * Pustaka gambar (dialog) untuk MediaPicker: cari, filter, pilih banyak,
 * dan upload langsung (pilih file, tarik, atau tempel dengan Ctrl+V).
 * Gaya admin "sharp": tanpa rounded, transisi 150ms.
 */

type Filter = 'all' | 'unused' | 'selected';

interface UploadRow {
  key: string;
  name: string;
  state: 'uploading' | 'done' | 'error';
  message?: string;
}

interface Props {
  cloudName: string;
  mode: 'gallery' | 'cover';
  projectId?: string;
  selectedIds: string[];
  coverId: string | null;
  known: Record<string, MediaAsset>;
  onToggle(asset: MediaAsset): void;
  onPickCover(asset: MediaAsset): void;
  onUploaded(assets: MediaAsset[]): void;
  onSeen(assets: MediaAsset[]): void;
  onClose(): void;
}

const PAGE_SIZE = 48;

const chip = (active: boolean) =>
  'border px-3 py-1.5 text-[11px] font-semibold transition-colors duration-150 ' +
  (active
    ? 'border-on-background bg-on-background text-background'
    : 'border-outline text-on-surface-variant hover:border-accent hover:text-accent');

export default function MediaLibrary({
  cloudName,
  mode,
  projectId,
  selectedIds,
  coverId,
  known,
  onToggle,
  onPickCover,
  onUploaded,
  onSeen,
  onClose,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const requestId = useRef(0);
  const dragDepth = useRef(0);

  const [query, setQuery] = useState('');
  const [debounced, setDebounced] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [items, setItems] = useState<MediaAsset[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [uploads, setUploads] = useState<UploadRow[]>([]);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(query.trim()), 250);
    return () => clearTimeout(timer);
  }, [query]);

  const load = async (offset: number) => {
    const id = ++requestId.current;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
      if (debounced) params.set('q', debounced);
      if (filter === 'unused') params.set('filter', 'unused');
      const res = await fetch(`/admin/api/assets?${params}`);
      if (!res.ok) throw new Error(await readApiError(res));
      const data = (await res.json()) as { items: MediaAsset[]; total: number };
      if (id !== requestId.current) return;
      setItems((prev) => (offset === 0 ? data.items : [...prev, ...data.items]));
      setTotal(data.total);
      onSeen(data.items);
    } catch (err) {
      if (id === requestId.current) setError(err instanceof Error ? err.message : String(err));
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  };

  useEffect(() => {
    if (filter !== 'selected') load(0);
  }, [debounced, filter]);

  // Fokus ke pencarian, kunci scroll halaman, Esc menutup.
  useEffect(() => {
    searchRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, []);

  const startUpload = async (files: File[]) => {
    if (files.length === 0) return;
    const rows: UploadRow[] = files.map((file, index) => ({
      key: `${Date.now()}-${index}-${file.name}`,
      name: file.name,
      state: 'uploading',
    }));
    const keyOf = new Map(files.map((file, index) => [file, rows[index].key]));
    setUploads((prev) => [...rows, ...prev].slice(0, 12));
    const patch = (file: File, change: Partial<UploadRow>) =>
      setUploads((prev) => prev.map((row) => (row.key === keyOf.get(file) ? { ...row, ...change } : row)));

    const { assets } = await uploadImages(files, cloudName, {
      onDone: (file, asset) => {
        patch(file, { state: 'done' });
        setItems((prev) => [asset, ...prev.filter((a) => a.id !== asset.id)]);
        setTotal((n) => n + 1);
      },
      onError: (file, message) => patch(file, { state: 'error', message }),
    });
    if (assets.length > 0) {
      onSeen(assets);
      onUploaded(assets);
    }
  };

  // Tempel (Ctrl+V) screenshot langsung dari clipboard.
  const uploadRef = useRef(startUpload);
  uploadRef.current = startUpload;
  useEffect(() => {
    const onPaste = (event: ClipboardEvent) => {
      const files = Array.from(event.clipboardData?.files ?? []).filter((f) =>
        f.type.startsWith('image/'),
      );
      if (files.length === 0) return;
      event.preventDefault();
      uploadRef.current(files);
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  // Jebakan fokus sederhana di dalam dialog.
  const onPanelKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Tab' || !panelRef.current) return;
    const focusable = Array.from(
      panelRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), input:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((el) => el.offsetParent !== null);
    if (focusable.length === 0) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const needle = debounced.toLowerCase();
  const visible: MediaAsset[] =
    filter === 'selected'
      ? selectedIds
          .map((id) => known[id])
          .filter((a): a is MediaAsset => Boolean(a) && !a.deleted)
          .filter((a) => !needle || displayName(a).toLowerCase().includes(needle))
      : items;

  const pick = (asset: MediaAsset) => (mode === 'cover' ? onPickCover(asset) : onToggle(asset));
  const canLoadMore = filter !== 'selected' && items.length < total;

  return (
    <div
      class="fixed inset-0 z-[60] flex items-stretch justify-center bg-black/50 sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={mode === 'cover' ? 'Pilih cover project' : 'Pustaka gambar'}
        onKeyDown={onPanelKeyDown}
        onInput={(event) => event.stopPropagation()}
        onChange={(event) => event.stopPropagation()}
        onDragEnter={(event) => {
          if (!event.dataTransfer?.types.includes('Files')) return;
          dragDepth.current += 1;
          setDragging(true);
        }}
        onDragOver={(event) => {
          if (event.dataTransfer?.types.includes('Files')) event.preventDefault();
        }}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (dragDepth.current === 0) setDragging(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          dragDepth.current = 0;
          setDragging(false);
          startUpload(Array.from(event.dataTransfer?.files ?? []));
        }}
        class={
          'relative flex h-full w-full max-w-5xl flex-col border border-outline bg-background ' +
          (dragging ? 'outline outline-2 outline-accent' : '')
        }
      >
        <header class="flex items-center justify-between gap-3 border-b border-outline px-4 py-3">
          <div class="min-w-0">
            <h3 class="text-sm font-bold uppercase tracking-wider text-on-background">
              {mode === 'cover' ? 'Pilih cover' : 'Pustaka gambar'}
            </h3>
            <p class="text-[11px] text-on-surface-variant">
              {mode === 'cover'
                ? 'Klik satu gambar untuk dijadikan cover.'
                : 'Klik untuk menambah atau melepas. Urutan klik = urutan di galeri.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            class="border border-outline px-3 py-1.5 text-[11px] font-semibold text-on-surface-variant transition-colors duration-150 hover:border-accent hover:text-accent"
          >
            Tutup (Esc)
          </button>
        </header>

        <div class="space-y-3 border-b border-outline px-4 py-3">
          <div class="flex flex-wrap items-center gap-2">
            <input
              ref={searchRef}
              type="search"
              value={query}
              placeholder="Cari nama file…"
              aria-label="Cari nama file"
              onInput={(event) => setQuery((event.target as HTMLInputElement).value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') event.preventDefault();
              }}
              class="min-w-[12rem] flex-1 border border-outline bg-background px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter gambar">
              <button type="button" class={chip(filter === 'all')} onClick={() => setFilter('all')}>
                Semua
              </button>
              <button type="button" class={chip(filter === 'unused')} onClick={() => setFilter('unused')}>
                Belum dipakai
              </button>
              {mode === 'gallery' && (
                <button
                  type="button"
                  class={chip(filter === 'selected')}
                  onClick={() => setFilter('selected')}
                >
                  Terpilih ({selectedIds.length})
                </button>
              )}
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-3 border border-dashed border-outline px-3 py-2.5">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              class="bg-on-background px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-background"
            >
              Upload gambar
            </button>
            <span class="text-[11px] text-on-surface-variant">
              atau tarik file ke sini, atau tempel dengan Ctrl+V · JPG, PNG, WEBP, AVIF · maks 10 MB
            </span>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              multiple
              class="sr-only"
              tabIndex={-1}
              onChange={(event) => {
                const input = event.target as HTMLInputElement;
                startUpload(Array.from(input.files ?? []));
                input.value = '';
              }}
            />
          </div>

          {uploads.length > 0 && (
            <ul class="max-h-24 space-y-0.5 overflow-y-auto text-[11px]" aria-live="polite">
              {uploads.map((row) => (
                <li
                  key={row.key}
                  class={
                    row.state === 'error'
                      ? 'text-error'
                      : row.state === 'done'
                        ? 'text-success'
                        : 'text-on-surface-variant'
                  }
                >
                  {row.state === 'uploading' && 'Mengunggah '}
                  {row.state === 'done' && 'Selesai · '}
                  {row.state === 'error' && 'Gagal · '}
                  {row.name}
                  {row.message ? `: ${row.message}` : ''}
                </li>
              ))}
            </ul>
          )}
        </div>

        <div class="min-h-0 flex-1 overflow-y-auto p-4">
          {error && (
            <p class="mb-3 border border-error/30 bg-error/10 p-3 text-xs text-error" role="alert">
              Gagal memuat pustaka: {error}{' '}
              <button type="button" class="underline" onClick={() => load(0)}>
                Coba lagi
              </button>
            </p>
          )}

          {!loading && !error && visible.length === 0 && (
            <p class="border border-dashed border-outline p-8 text-center text-sm text-on-surface-variant">
              {filter === 'selected'
                ? 'Belum ada gambar terpilih.'
                : debounced
                  ? `Tidak ada gambar untuk “${debounced}”.`
                  : filter === 'unused'
                    ? 'Semua gambar sudah dipakai project.'
                    : 'Pustaka masih kosong. Upload gambar pertama di atas.'}
            </p>
          )}

          <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {visible.map((asset) => {
              const order = selectedIds.indexOf(asset.id) + 1;
              const isSelected = mode === 'cover' ? coverId === asset.id : order > 0;
              const others = asset.usedIn.filter((u) => u.id !== projectId);
              const meta = [dimensionsLabel(asset), formatBytes(asset.bytes)].filter(Boolean).join(' · ');
              return (
                <li key={asset.id}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => pick(asset)}
                    class={
                      'group relative flex w-full flex-col border text-left transition-colors duration-150 ' +
                      (isSelected
                        ? 'border-accent ring-2 ring-accent ring-offset-2 ring-offset-background'
                        : 'border-outline hover:border-outline-strong')
                    }
                  >
                    <span class="relative block aspect-[4/3] w-full bg-surface-hover">
                      <img
                        src={thumbUrl(cloudName, asset.publicId)}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        class="h-full w-full object-contain"
                      />
                      {isSelected && (
                        <span class="absolute right-1.5 top-1.5 grid min-h-[1.25rem] min-w-[1.25rem] place-items-center bg-accent px-1 text-[10px] font-bold text-white">
                          {mode === 'cover' ? 'Cover' : order}
                        </span>
                      )}
                    </span>
                    <span class="block border-t border-outline px-2 py-1.5">
                      <span class="block truncate text-[11px] font-semibold text-on-background">
                        {displayName(asset)}
                      </span>
                      <span class="block truncate text-[10px] text-on-surface-variant">{meta || '—'}</span>
                      <span class="block truncate text-[10px] text-on-surface-variant">
                        {others.length > 0
                          ? `dipakai: ${others.map((u) => u.title).join(', ')}`
                          : asset.usedIn.length > 0
                            ? 'dipakai di project ini'
                            : 'belum dipakai'}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>

          {loading && (
            <p class="py-4 text-center text-xs text-on-surface-variant" aria-live="polite">
              Memuat…
            </p>
          )}

          {canLoadMore && !loading && (
            <div class="mt-4 text-center">
              <button
                type="button"
                onClick={() => load(items.length)}
                class="border border-outline px-4 py-2 text-[11px] font-semibold text-on-surface-variant transition-colors duration-150 hover:border-accent hover:text-accent"
              >
                Muat lebih banyak ({items.length} dari {total})
              </button>
            </div>
          )}
        </div>

        <footer class="flex items-center justify-between gap-3 border-t border-outline px-4 py-3">
          <p class="text-[11px] text-on-surface-variant">
            {mode === 'gallery'
              ? `${selectedIds.length} gambar di galeri`
              : filter === 'selected'
                ? ''
                : `${total} gambar di pustaka`}
          </p>
          <button
            type="button"
            onClick={onClose}
            class="bg-on-background px-5 py-2 text-[11px] font-bold uppercase tracking-wider text-background"
          >
            Selesai
          </button>
        </footer>
      </div>
    </div>
  );
}
