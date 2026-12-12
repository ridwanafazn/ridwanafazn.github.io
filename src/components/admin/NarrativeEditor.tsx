import { useEffect, useLayoutEffect, useRef, useState } from 'preact/hooks';
import { NARRATIVE_MAX, NARRATIVE_PRESETS, insertHeading, parseNarrative } from '../../lib/narrative';
import { notifyFieldChange } from '../../scripts/admin-form';

/**
 * Editor narasi project (island admin) untuk `longDescription`.
 *
 * Textarea tetap kontrol form biasa (name="longDescription"), jadi FormData,
 * penanda "belum disimpan" lewat event `input`, dan tanpa-JS tetap bekerja.
 * Tombol bagian menyisipkan baris `## Judul` di kursor; perubahan lewat
 * tombol memicu `field:change` karena tidak ada event `input` bawaan.
 */

interface Props {
  name?: string;
  initialValue: string;
  maxLength?: number;
}

const toolBtn =
  'border border-outline px-2.5 py-1 text-[11px] font-semibold text-on-surface-variant transition-colors duration-150 hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40';

export default function NarrativeEditor({
  name = 'longDescription',
  initialValue,
  maxLength = NARRATIVE_MAX,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const pendingCaret = useRef<number | null>(null);

  const [value, setValue] = useState(initialValue);
  const [mode, setMode] = useState<'write' | 'preview'>('write');
  const [full, setFull] = useState(false);

  // Hidrasi Preact membuang teks anak <textarea> hasil SSR dan tidak mengisi
  // ulang `value`, sehingga DOM kosong padahal state terisi, dan menyimpan akan
  // menghapus narasi. Isi ulang saat mount (sebelum ada interaksi apa pun).
  useLayoutEffect(() => {
    const area = areaRef.current;
    if (area && area.value !== value) area.value = value;
  }, []);

  // Letakkan kursor setelah teks disisipkan lewat tombol.
  useEffect(() => {
    if (pendingCaret.current === null || !areaRef.current) return;
    const caret = pendingCaret.current;
    pendingCaret.current = null;
    areaRef.current.focus();
    areaRef.current.setSelectionRange(caret, caret);
  });

  const addHeading = (heading: string) => {
    const area = areaRef.current;
    const caret = area ? area.selectionStart : value.length;
    const result = insertHeading(value, caret, heading, maxLength);
    if (!result) {
      setFull(true);
      return;
    }
    setFull(false);
    pendingCaret.current = result.caret;
    setValue(result.value);
    if (rootRef.current) notifyFieldChange(rootRef.current);
  };

  const length = value.length;
  const sections = parseNarrative(value);
  const counterClass =
    length >= maxLength
      ? 'text-error'
      : length >= maxLength * 0.9
        ? 'text-warning'
        : 'text-on-surface-variant';

  return (
    <div ref={rootRef} class="space-y-2">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <div class="flex flex-wrap items-center gap-1.5" role="group" aria-label="Sisipkan judul bagian">
          {NARRATIVE_PRESETS.map((preset) => (
            <button
              key={preset}
              type="button"
              class={toolBtn}
              disabled={mode === 'preview'}
              onClick={() => addHeading(preset)}
            >
              ## {preset}
            </button>
          ))}
          <button type="button" class={toolBtn} disabled={mode === 'preview'} onClick={() => addHeading('')}>
            ## Bagian lain
          </button>
        </div>

        <div class="flex items-center gap-1" role="group" aria-label="Mode editor">
          <button
            type="button"
            class={toolBtn + (mode === 'write' ? ' !border-accent !text-accent' : '')}
            aria-pressed={mode === 'write'}
            onClick={() => setMode('write')}
          >
            Tulis
          </button>
          <button
            type="button"
            class={toolBtn + (mode === 'preview' ? ' !border-accent !text-accent' : '')}
            aria-pressed={mode === 'preview'}
            onClick={() => setMode('preview')}
          >
            Pratinjau
          </button>
        </div>
      </div>

      {/* Textarea tetap di DOM saat pratinjau supaya nilainya ikut terkirim. */}
      <textarea
        ref={areaRef}
        name={name}
        value={value}
        maxLength={maxLength}
        rows={12}
        hidden={mode === 'preview'}
        spellcheck
        onInput={(event) => {
          setValue((event.target as HTMLTextAreaElement).value);
          setFull(false);
        }}
        class="w-full border border-outline bg-background px-3 py-2.5 text-sm leading-relaxed outline-none focus:border-accent aria-[invalid=true]:border-error"
      />

      {mode === 'preview' && (
        <div class="min-h-[12rem] border border-outline bg-background px-4 py-2">
          {sections.length === 0 ? (
            <p class="py-6 text-center text-sm text-on-surface-variant">Narasi masih kosong.</p>
          ) : (
            sections.map((section, index) => (
              <section
                key={index}
                class="grid gap-3 border-t border-outline py-5 first:border-t-0 md:grid-cols-12 md:gap-6"
              >
                {section.heading ? (
                  <h4 class="text-base font-bold tracking-tight text-on-background md:col-span-3">
                    {section.heading}
                  </h4>
                ) : (
                  <h4 class="text-[11px] font-bold uppercase tracking-wider text-on-surface-variant md:col-span-3">
                    Ringkasan
                  </h4>
                )}
                <div class="space-y-3 text-[14px] leading-relaxed text-on-surface-variant md:col-span-9">
                  {section.paragraphs.map((paragraph, i) => (
                    <p key={i}>{paragraph}</p>
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      )}

      <div class="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
        <p class="text-[11px] leading-relaxed text-on-surface-variant">
          Awali baris dengan <code class="font-mono">## </code> untuk judul bagian. Satu baris kosong = paragraf baru.
          Teks sebelum judul pertama menjadi ringkasan.
        </p>
        <p class={'shrink-0 font-mono text-[11px] tabular-nums ' + counterClass} aria-live="off">
          {length} / {maxLength}
          {full && <span class="ml-2 font-sans font-semibold text-error">Tidak muat, kurangi teks dulu.</span>}
        </p>
      </div>
    </div>
  );
}
