// src/scripts/admin-form.ts — penjaga perubahan belum tersimpan + Ctrl/Cmd+S
// dan pesan error per field untuk form admin (edit/baru project).
import { parseApiError } from '../lib/media';

// ─── Error per field ─────────────────────────────────────────────────────────
//
// Kontrak markup: bungkus tiap isian dengan `data-field="<nama field API>"`
// (label biasa, atau <div> di sekeliling island). Pesan error ditambahkan di
// akhir pembungkus; island Preact tidak ikut menyentuhnya karena hanya
// mengelola elemen akarnya sendiri.

export interface ApiFailure {
  /** Ringkasan satu baris (untuk toast). */
  message: string;
  /** Nama field API → pesan, bila server mengirimnya (`{ fields }`). */
  fields: Record<string, string>;
}

export async function readApiFailure(res: Response): Promise<ApiFailure> {
  const text = await res.text().catch(() => '');
  let fields: Record<string, string> = {};
  try {
    const body = JSON.parse(text);
    if (body && typeof body.fields === 'object' && body.fields) {
      fields = Object.fromEntries(
        Object.entries(body.fields).filter(([, v]) => typeof v === 'string'),
      ) as Record<string, string>;
    }
  } catch {
    // bukan JSON: tanpa info per field
  }
  return { message: parseApiError(text, res.status), fields };
}

const FIELD_SELECTOR = '[data-field]';
const CONTROL_SELECTOR = 'input:not([type="hidden"]), textarea, select';

export function clearFieldError(host: Element | null) {
  if (!host) return;
  host.querySelector(':scope > [data-field-error]')?.remove();
  // Hanya atribut yang dipasang `showFieldErrors`; `aria-invalid` milik island
  // (mis. baris link setengah terisi) dikelola Preact dan tidak boleh disentuh.
  host.querySelectorAll<HTMLElement>('[data-field-invalid]').forEach((el) => {
    el.removeAttribute('aria-invalid');
    el.removeAttribute('aria-describedby');
    el.removeAttribute('data-field-invalid');
  });
}

export function clearFieldErrors(form: HTMLElement) {
  form.querySelectorAll(FIELD_SELECTOR).forEach(clearFieldError);
}

/**
 * Tampilkan pesan di bawah masing-masing field, tandai kontrolnya
 * `aria-invalid`, lalu fokus ke field pertama yang bermasalah.
 * Mengembalikan field yang tidak punya pembungkus di halaman (tetap perlu
 * dilaporkan lewat toast oleh pemanggil).
 */
export function showFieldErrors(form: HTMLElement, fields: Record<string, string>) {
  clearFieldErrors(form);
  const unmatched: Record<string, string> = {};
  let firstHost: HTMLElement | null = null;

  for (const [name, message] of Object.entries(fields)) {
    // `data-field` boleh memuat beberapa nama (mis. "gallery coverImageId").
    const host = form.querySelector<HTMLElement>(`[data-field~="${CSS.escape(name)}"]`);
    if (!host) {
      unmatched[name] = message;
      continue;
    }
    const note = document.createElement('p');
    note.id = `field-error-${name}`;
    note.dataset.fieldError = '';
    note.setAttribute('role', 'alert');
    note.className = 'mt-1.5 text-[12px] font-semibold leading-snug text-error';
    note.textContent = message;
    host.append(note);

    const control = host.querySelector<HTMLElement>(CONTROL_SELECTOR);
    control?.setAttribute('aria-invalid', 'true');
    control?.setAttribute('aria-describedby', note.id);
    control?.setAttribute('data-field-invalid', '');
    firstHost ??= host;
  }

  if (firstHost) {
    firstHost.scrollIntoView({ block: 'center', behavior: 'smooth' });
    firstHost.querySelector<HTMLElement>(CONTROL_SELECTOR)?.focus({ preventScroll: true });
  }
  return unmatched;
}

/**
 * Tampilkan kegagalan simpan: pesan per field bila ada, dan kembalikan teks
 * untuk toast. Bila semua pesan sudah tampil di field, toast cukup merujuknya.
 */
export function reportFailure(form: HTMLElement, failure: ApiFailure): string {
  const count = Object.keys(failure.fields).length;
  if (count === 0) return failure.message;
  const unmatched = showFieldErrors(form, failure.fields);
  const loose = Object.values(unmatched);
  if (loose.length) return loose.join('; ');
  return count === 1 ? 'Satu isian perlu diperbaiki (ditandai merah)' : `${count} isian perlu diperbaiki (ditandai merah)`;
}

/**
 * Selesaikan isian yang sedang diketik sebelum payload disusun: blur memicu
 * penerapan chip tech stack yang belum di-Enter dan normalisasi URL. Fokus
 * dikembalikan setelahnya supaya Ctrl+S tidak mengganggu pengetikan.
 */
export async function flushPendingInput(form: HTMLElement) {
  const active = document.activeElement;
  if (!(active instanceof HTMLElement) || !form.contains(active)) return;
  if (!active.matches('input, textarea')) return;
  active.blur();
  await new Promise((resolve) => setTimeout(resolve, 0));
  active.focus({ preventScroll: true });
}

// ─── Penjaga perubahan belum tersimpan ───────────────────────────────────────

interface GuardOptions {
  /** Dipanggil saat pengguna menekan Ctrl/Cmd+S. */
  onSave: () => void;
  /** Elemen teks status ("Belum disimpan" / "Semua perubahan tersimpan"). */
  indicator?: HTMLElement | null;
}

export function guardUnsaved(form: HTMLFormElement, { onSave, indicator }: GuardOptions) {
  let dirty = false;

  const render = () => {
    if (!indicator) return;
    indicator.textContent = dirty ? 'Belum disimpan' : 'Semua perubahan tersimpan';
    indicator.dataset.state = dirty ? 'dirty' : 'clean';
  };

  const markDirty = () => {
    if (dirty) return;
    dirty = true;
    render();
  };

  const markClean = () => {
    dirty = false;
    render();
  };

  // Mengedit field menghapus pesan error field itu.
  const onEdit = (event: Event) => {
    markDirty();
    const target = event.target;
    if (target instanceof Element) clearFieldError(target.closest(FIELD_SELECTOR));
  };

  form.addEventListener('input', onEdit);
  form.addEventListener('change', onEdit);
  // Dikirim island (MediaPicker, editor Links/Tech stack) saat nilai berubah
  // lewat tombol atau seret, yang tidak memicu `input`/`change` bawaan.
  form.addEventListener('media:change', onEdit);
  form.addEventListener('field:change', onEdit);

  window.addEventListener('beforeunload', (event) => {
    if (!dirty) return;
    event.preventDefault();
    event.returnValue = '';
  });

  document.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && !event.shiftKey && event.key.toLowerCase() === 's') {
      event.preventDefault();
      onSave();
    }
  });

  render();
  return { markDirty, markClean, isDirty: () => dirty };
}

/** Beri tahu form bahwa island mengubah nilainya (tanpa event `input` bawaan). */
export function notifyFieldChange(from: Element) {
  from.dispatchEvent(new CustomEvent('field:change', { bubbles: true }));
}
