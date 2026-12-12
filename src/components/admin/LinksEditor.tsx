import { useEffect, useRef, useState } from 'preact/hooks';
import { notifyFieldChange } from '../../scripts/admin-form';

/**
 * Editor tautan project (island admin). Menggantikan textarea "label | url | icon".
 *
 * Kontrak dengan form (sama dengan MediaPicker, gotcha 32): state awal = data
 * tersimpan; input hidden `links` (JSON) `disabled` sampai pengguna mengubah
 * sesuatu, jadi menyimpan tanpa menyentuh tautan tidak menimpa apa pun, dan
 * tautan lama yang formatnya aneh tidak menghalangi simpan field lain.
 *
 * `icon` tidak dirender di situs mana pun saat ini, jadi tidak ada pemilihnya:
 * nilai lama dipertahankan apa adanya, baris baru memakai "link".
 */

export interface LinkItem {
  label: string;
  url: string;
  icon: string;
}

interface Row extends LinkItem {
  key: number;
}

interface Props {
  initialLinks: LinkItem[];
}

const MAX_ROWS = 12;
const LABEL_SUGGESTIONS = ['Live demo', 'Source code', 'GitHub', 'Case study', 'Dokumentasi', 'Demo video', 'Figma'];

const smallBtn =
  'grid h-7 w-7 place-items-center border border-outline text-[11px] font-semibold text-on-surface-variant transition-colors duration-150 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-outline disabled:hover:text-on-surface-variant';
const fieldInput =
  'w-full border border-outline bg-background px-3 py-2 text-sm outline-none focus:border-accent aria-[invalid=true]:border-error';

/** "github.com/x" → "https://github.com/x". Skema apa pun (mailto:, https:) dibiarkan. */
export function normalizeUrl(raw: string): string {
  const value = raw.trim();
  if (!value || /^[a-z][a-z0-9+.-]*:/i.test(value)) return value;
  return `https://${value.replace(/^\/+/, '')}`;
}

export function serializeLinks(rows: LinkItem[]): string {
  return JSON.stringify(
    rows
      .filter((row) => row.label.trim() || row.url.trim())
      .map((row) => ({ label: row.label.trim(), url: row.url.trim(), icon: row.icon || 'link' })),
  );
}

export default function LinksEditor({ initialLinks }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nextKey = useRef(initialLinks.length);
  const mounted = useRef(false);
  const focusKey = useRef<number | null>(null);

  const [rows, setRows] = useState<Row[]>(() => initialLinks.map((link, key) => ({ ...link, key })));
  const [touched, setTouched] = useState(false);
  const [dragFrom, setDragFrom] = useState<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);

  // Beri tahu form (penanda "belum disimpan"); lewati render pertama.
  useEffect(() => {
    if (!mounted.current) {
      mounted.current = true;
      return;
    }
    if (rootRef.current) notifyFieldChange(rootRef.current);
  }, [rows]);

  // Fokus ke baris yang baru ditambahkan.
  useEffect(() => {
    if (focusKey.current === null) return;
    rootRef.current
      ?.querySelector<HTMLInputElement>(`[data-row-key="${focusKey.current}"] input`)
      ?.focus();
    focusKey.current = null;
  });

  const change = (update: (prev: Row[]) => Row[]) => {
    setRows(update);
    setTouched(true);
  };

  const patch = (key: number, part: Partial<LinkItem>) =>
    change((prev) => prev.map((row) => (row.key === key ? { ...row, ...part } : row)));

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= rows.length) return;
    change((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const addRow = () => {
    if (rows.length >= MAX_ROWS) return;
    const key = nextKey.current++;
    focusKey.current = key;
    change((prev) => [...prev, { key, label: '', url: '', icon: 'link' }]);
  };

  const onKeyDown = (event: KeyboardEvent, index: number, field: 'label' | 'url') => {
    if (event.key !== 'Enter') return;
    // Enter tidak boleh mengirim form; arahkan ke isian berikutnya.
    event.preventDefault();
    event.stopPropagation();
    const row = (event.currentTarget as HTMLElement).closest('li');
    if (field === 'label') {
      row?.querySelector<HTMLInputElement>('input[data-role="url"]')?.focus();
    } else if (index === rows.length - 1) {
      addRow();
    } else {
      rootRef.current
        ?.querySelectorAll<HTMLInputElement>('input[data-role="label"]')
        [index + 1]?.focus();
    }
  };

  return (
    <div ref={rootRef} class="space-y-3">
      <input type="hidden" name="links" value={serializeLinks(rows)} disabled={!touched} />

      <p class="text-[11px] leading-relaxed text-on-surface-variant">
        Link pertama tampil sebagai tombol utama di halaman project; sisanya sebagai daftar teks.
        Seret ⠿ atau pakai ▲▼ untuk mengubah urutan.
      </p>

      <datalist id="link-label-suggestions">
        {LABEL_SUGGESTIONS.map((label) => (
          <option key={label} value={label} />
        ))}
      </datalist>

      {rows.length === 0 ? (
        <button
          type="button"
          onClick={addRow}
          class="w-full border border-dashed border-outline px-4 py-5 text-center text-sm text-on-surface-variant transition-colors duration-150 hover:border-accent hover:text-accent"
        >
          Belum ada link. Klik untuk menambah.
        </button>
      ) : (
        <ol class="space-y-2">
          {rows.map((row, index) => {
            const incomplete = Boolean(row.label.trim()) !== Boolean(row.url.trim());
            return (
              <li
                key={row.key}
                data-row-key={row.key}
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
                  'border bg-background p-2.5 transition-opacity duration-150 ' +
                  (dragFrom === index ? 'opacity-40 ' : '') +
                  (dragOver === index && dragFrom !== index
                    ? 'border-accent ring-2 ring-accent'
                    : 'border-outline')
                }
              >
                <div class="flex items-start gap-2">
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
                    class="mt-0.5 grid h-9 w-7 shrink-0 cursor-grab select-none place-items-center text-on-surface-variant active:cursor-grabbing"
                  >
                    ⠿
                  </span>

                  <div class="grid min-w-0 flex-1 gap-2 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
                    <input
                      type="text"
                      data-role="label"
                      list="link-label-suggestions"
                      value={row.label}
                      maxLength={50}
                      placeholder="Label, mis. Live demo"
                      aria-label={`Label link ${index + 1}`}
                      aria-invalid={incomplete && !row.label.trim() ? 'true' : undefined}
                      onInput={(event) => patch(row.key, { label: (event.target as HTMLInputElement).value })}
                      onKeyDown={(event) => onKeyDown(event, index, 'label')}
                      class={fieldInput}
                    />
                    <input
                      // type="text": type="url" memunculkan gelembung validasi bawaan (Inggris) saat Ctrl+S
                      // dengan URL belum dinormalisasi; server yang memvalidasi.
                      type="text"
                      data-role="url"
                      inputMode="url"
                      value={row.url}
                      placeholder="https://…"
                      aria-label={`URL link ${index + 1}`}
                      aria-invalid={incomplete && !row.url.trim() ? 'true' : undefined}
                      onInput={(event) => patch(row.key, { url: (event.target as HTMLInputElement).value })}
                      onBlur={(event) => {
                        const input = event.target as HTMLInputElement;
                        const fixed = normalizeUrl(input.value);
                        if (fixed !== input.value) patch(row.key, { url: fixed });
                      }}
                      onKeyDown={(event) => onKeyDown(event, index, 'url')}
                      class={fieldInput + ' font-mono text-xs'}
                    />
                  </div>

                  <div class="flex shrink-0 gap-1">
                    <button
                      type="button"
                      class={smallBtn}
                      disabled={index === 0}
                      aria-label={`Naikkan link ${index + 1}`}
                      onClick={() => move(index, index - 1)}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      class={smallBtn}
                      disabled={index === rows.length - 1}
                      aria-label={`Turunkan link ${index + 1}`}
                      onClick={() => move(index, index + 1)}
                    >
                      ▼
                    </button>
                    <button
                      type="button"
                      class={smallBtn + ' hover:!border-error hover:!text-error'}
                      aria-label={`Hapus link ${index + 1}`}
                      onClick={() => change((prev) => prev.filter((r) => r.key !== row.key))}
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div class="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 pl-9">
                  <span
                    class={
                      'text-[10px] font-bold uppercase tracking-wider ' +
                      (index === 0 ? 'text-accent' : 'text-on-surface-variant')
                    }
                  >
                    {index === 0 ? 'Tombol utama' : 'Tautan lain'}
                  </span>
                  {incomplete && (
                    <span role="status" class="text-[11px] font-semibold text-error">
                      Lengkapi label dan URL, atau hapus baris ini. Baris setengah terisi tidak bisa disimpan.
                    </span>
                  )}
                </div>
              </li>
            );
          })}
        </ol>
      )}

      {rows.length > 0 && (
        <button
          type="button"
          onClick={addRow}
          disabled={rows.length >= MAX_ROWS}
          class="border border-outline px-3 py-1.5 text-[11px] font-bold uppercase tracking-wider text-on-surface-variant transition-colors duration-150 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40"
        >
          + Tambah link
        </button>
      )}
    </div>
  );
}
