import { useEffect, useRef, useState } from 'preact/hooks';
import { notifyFieldChange } from '../../scripts/admin-form';

/**
 * Input chip untuk tech stack (island admin).
 *
 * Kontrak dengan form (sama dengan MediaPicker, gotcha 32): state awal = data
 * tersimpan; input hidden `<name>` (JSON array) `disabled` sampai pengguna
 * mengubah sesuatu. Urutan chip = urutan tampil di halaman project, jadi chip
 * bisa diseret.
 */

interface Props {
  name: string;
  initialTags: string[];
  /** Teknologi yang sudah dipakai project lain, diurutkan paling sering dulu. */
  suggestions?: string[];
  maxLength?: number;
  placeholder?: string;
}

export const MAX_TAG_LENGTH = 30;

const SUGGESTION_LIMIT = 10;

/** Pecah teks tempel ("A, B\nC") jadi tag bersih tanpa duplikat. */
export function splitTags(raw: string): string[] {
  return raw
    .split(/[,\n;]/)
    .map((tag) => tag.trim().replace(/\s+/g, ' '))
    .filter(Boolean);
}

export function addTags(current: string[], incoming: string[], maxLength = MAX_TAG_LENGTH): string[] {
  const seen = new Set(current.map((tag) => tag.toLowerCase()));
  const next = [...current];
  for (const tag of incoming) {
    const clipped = tag.slice(0, maxLength);
    if (!clipped || seen.has(clipped.toLowerCase())) continue;
    seen.add(clipped.toLowerCase());
    next.push(clipped);
  }
  return next;
}

export default function TagInput({
  name,
  initialTags,
  suggestions = [],
  maxLength = MAX_TAG_LENGTH,
  placeholder = 'Ketik lalu Enter atau koma',
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const mounted = useRef(false);

  const [tags, setTags] = useState<string[]>(initialTags);
  const [draft, setDraft] = useState('');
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
  }, [tags]);

  const change = (update: (prev: string[]) => string[]) => {
    setTags(update);
    setTouched(true);
  };

  const commit = (raw: string) => {
    const incoming = splitTags(raw);
    if (incoming.length) change((prev) => addTags(prev, incoming, maxLength));
    setDraft('');
  };

  const move = (from: number, to: number) => {
    if (from === to) return;
    change((prev) => {
      const next = [...prev];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
  };

  const query = draft.trim().toLowerCase();
  const chosen = new Set(tags.map((tag) => tag.toLowerCase()));
  const visibleSuggestions = suggestions
    .filter((tag) => !chosen.has(tag.toLowerCase()) && (!query || tag.toLowerCase().includes(query)))
    .slice(0, SUGGESTION_LIMIT);

  return (
    <div ref={rootRef} class="space-y-2">
      <input type="hidden" name={name} value={JSON.stringify(tags)} disabled={!touched} />

      <div
        class="flex flex-wrap items-center gap-1.5 border border-outline bg-background p-2 focus-within:border-accent has-[[aria-invalid=true]]:border-error"
        onClick={(event) => {
          if (event.target === event.currentTarget) inputRef.current?.focus();
        }}
      >
        {tags.map((tag, index) => (
          <span
            key={`${index}-${tag}`}
            draggable
            title="Seret untuk mengubah urutan"
            onDragStart={(event) => {
              setDragFrom(index);
              if (event.dataTransfer) {
                event.dataTransfer.effectAllowed = 'move';
                event.dataTransfer.setData('text/plain', tag);
              }
            }}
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
            onDragEnd={() => {
              setDragFrom(null);
              setDragOver(null);
            }}
            class={
              'inline-flex cursor-grab items-center gap-1 border bg-surface py-0.5 pl-2 pr-0.5 text-[12px] font-medium text-on-background ' +
              (dragFrom === index ? 'opacity-40 ' : '') +
              (dragOver === index && dragFrom !== index ? 'border-accent ring-2 ring-accent' : 'border-outline')
            }
          >
            {tag}
            <button
              type="button"
              aria-label={`Hapus ${tag}`}
              onClick={() => change((prev) => prev.filter((_, i) => i !== index))}
              class="grid h-5 w-5 place-items-center text-[11px] font-bold text-on-surface-variant transition-colors duration-150 hover:text-error"
            >
              ✕
            </button>
          </span>
        ))}

        <input
          ref={inputRef}
          type="text"
          value={draft}
          maxLength={maxLength}
          placeholder={tags.length ? 'Tambah…' : placeholder}
          aria-label="Tambah teknologi"
          autoComplete="off"
          onInput={(event) => {
            const value = (event.target as HTMLInputElement).value;
            // Teks tempel berisi koma/baris baru langsung dipecah jadi chip.
            if (/[,\n;]/.test(value)) commit(value);
            else setDraft(value);
          }}
          onPaste={(event) => {
            // Input satu baris membuang baris baru dari teks tempel, jadi
            // "A\nB" menjadi "AB". Pecah daftar dari clipboard sebelum itu terjadi.
            const text = event.clipboardData?.getData('text') ?? '';
            if (!/[,\n;]/.test(text)) return;
            event.preventDefault();
            commit(draft + text);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Enter' || event.key === ',') {
              // Enter tidak boleh mengirim form.
              event.preventDefault();
              event.stopPropagation();
              commit(draft);
            } else if (event.key === 'Backspace' && !draft && tags.length) {
              change((prev) => prev.slice(0, -1));
            }
          }}
          onBlur={() => draft.trim() && commit(draft)}
          class="min-w-[8rem] flex-1 bg-transparent px-1 py-1 text-sm outline-none"
        />
      </div>

      {visibleSuggestions.length > 0 && (
        <div class="flex flex-wrap items-center gap-1.5" aria-label="Saran teknologi">
          <span class="text-[11px] font-semibold text-on-surface-variant">Saran:</span>
          {visibleSuggestions.map((tag) => (
            <button
              key={tag}
              type="button"
              // onMouseDown: jangan biarkan input kehilangan fokus (blur) sebelum klik.
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                change((prev) => addTags(prev, [tag], maxLength));
                setDraft('');
                inputRef.current?.focus();
              }}
              class="border border-dashed border-outline px-2 py-0.5 text-[11px] font-semibold text-on-surface-variant transition-colors duration-150 hover:border-accent hover:text-accent"
            >
              + {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
