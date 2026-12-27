// src/scripts/portfolio-list.ts — interaksi daftar project admin.
//
// Dua tampilan memuat baris yang sama: tabel desktop (`tbody#portfolio-rows`,
// `tr[data-row]`) dan kartu ponsel (`#portfolio-cards`, `[data-row]`). Semua
// perubahan (cari, hapus, urut) diterapkan ke keduanya supaya tetap sinkron.

import { parseApiError } from '../lib/media';

type ToastOptions = {
  duration?: number;
  action?: { label: string; onClick: () => void | Promise<void> };
};
type Notify = (message: string, type?: 'success' | 'error', options?: ToastOptions) => void;

export interface ListOptions {
  /** Diganti saat pengujian; bawaannya `fetch` global. */
  fetchFn?: typeof fetch;
  notify?: Notify;
  reload?: () => void;
  /** Jeda sebelum urutan hasil ▲▼ dikirim (ms), supaya ketukan beruntun jadi satu simpan. */
  saveDelay?: number;
  /** Lama tombol "Urungkan" tampil setelah hapus (ms). */
  undoMs?: number;
}

const JSON_HEADERS = { 'content-type': 'application/json' };

export function initPortfolioList(options: ListOptions = {}) {
  const call = (url: string, init?: RequestInit) => (options.fetchFn ?? fetch)(url, init);
  const notify: Notify = options.notify ?? ((message, type, opts) => (window as any).toast?.(message, type, opts));
  const reload = options.reload ?? (() => location.reload());
  const saveDelay = options.saveDelay ?? 600;
  const undoMs = options.undoMs ?? 8000;

  const tbody = document.getElementById('portfolio-rows');
  const cards = document.getElementById('portfolio-cards');
  const search = document.getElementById('portfolio-search') as HTMLInputElement | null;
  const countEl = document.getElementById('row-count');
  const noMatch = document.getElementById('no-match');
  const hintNormal = document.getElementById('reorder-hint');
  const hintLocked = document.getElementById('reorder-locked');
  const canReorder = tbody?.dataset.canReorder === 'true';

  let total = tbody ? tbody.querySelectorAll('tr[data-row]').length : 0;
  let searching = false;

  const failure = async (res: Response) =>
    notify(`Gagal: ${parseApiError(await res.text().catch(() => ''), res.status)}`, 'error');

  // ── Cari ──────────────────────────────────────────────────────────────────

  const applyFilter = () => {
    const tokens = (search?.value ?? '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    searching = tokens.length > 0;
    const matches = (el: HTMLElement) => tokens.every((token) => (el.dataset.search ?? '').includes(token));

    let visible = 0;
    tbody?.querySelectorAll<HTMLElement>('tr[data-row]').forEach((row) => {
      const show = matches(row);
      row.classList.toggle('hidden', !show);
      if (show) visible += 1;
    });
    cards?.querySelectorAll<HTMLElement>('[data-row]').forEach((card) => card.classList.toggle('hidden', !matches(card)));

    if (countEl) countEl.textContent = searching ? `${visible} dari ${total}` : String(total);
    noMatch?.classList.toggle('hidden', !(searching && visible === 0));
    // Urutan hanya bermakna untuk daftar utuh; saat mencari, kunci.
    document.querySelectorAll('[data-move-group]').forEach((group) => group.classList.toggle('hidden', searching));
    hintNormal?.classList.toggle('hidden', searching);
    hintLocked?.classList.toggle('hidden', !searching);
    document.querySelectorAll<HTMLElement>('[data-list]').forEach((el) => {
      el.style.display = total === 0 ? 'none' : '';
    });

    if (search) {
      const url = new URL(location.href);
      if (searching) url.searchParams.set('q', search.value.trim());
      else url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
  };

  if (search) {
    search.value = new URL(location.href).searchParams.get('q') ?? '';
    search.addEventListener('input', applyFilter);
    search.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && search.value) {
        event.preventDefault();
        search.value = '';
        applyFilter();
      }
    });
  }

  // ── Urutan ────────────────────────────────────────────────────────────────

  const tableRows = () => (tbody ? [...tbody.querySelectorAll<HTMLElement>('tr[data-row]')] : []);
  const cardRows = () => (cards ? [...cards.querySelectorAll<HTMLElement>('[data-row]')] : []);
  const orderedIds = () => tableRows().map((row) => row.dataset.row!);

  const arrange = (container: HTMLElement | null, ids: string[]) => {
    if (!container) return;
    const byId = new Map<string, Element>();
    container.querySelectorAll('[data-row]').forEach((el) => byId.set((el as HTMLElement).dataset.row!, el));
    for (const id of ids) {
      const el = byId.get(id);
      if (el) container.append(el);
    }
  };

  const updateMoveButtons = () => {
    const rows = cardRows();
    rows.forEach((card, index) => {
      const up = card.querySelector<HTMLButtonElement>('[data-move="up"]');
      const down = card.querySelector<HTMLButtonElement>('[data-move="down"]');
      if (up) up.disabled = index === 0;
      if (down) down.disabled = index === rows.length - 1;
    });
  };

  let timer = 0;
  let saving = false;
  let again = false;

  const flush = async () => {
    window.clearTimeout(timer);
    timer = 0;
    if (saving) {
      again = true;
      return;
    }
    saving = true;
    try {
      const res = await call('/admin/api/portfolio/reorder', {
        method: 'POST',
        headers: JSON_HEADERS,
        body: JSON.stringify({ ids: orderedIds() }),
      });
      if (!res.ok) throw new Error(parseApiError(await res.text().catch(() => ''), res.status));
      notify('Urutan project disimpan');
    } catch (err) {
      notify(`Gagal menyimpan urutan: ${err instanceof Error ? err.message : err}`, 'error');
      // Kembalikan tampilan ke urutan yang sebenarnya di server.
      window.setTimeout(reload, 1500);
    } finally {
      saving = false;
    }
    if (again) {
      again = false;
      void flush();
    }
  };

  const scheduleSave = (delay: number) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => void flush(), delay);
  };

  // Menutup tab sebelum jeda habis tidak boleh membuang urutan terakhir.
  window.addEventListener('pagehide', () => {
    if (!timer) return;
    void call('/admin/api/portfolio/reorder', {
      method: 'POST',
      headers: JSON_HEADERS,
      body: JSON.stringify({ ids: orderedIds() }),
      keepalive: true,
    });
  });

  if (canReorder && tbody) {
    // Seret baris (desktop).
    let dragging: HTMLElement | null = null;

    tbody.addEventListener('dragstart', (event) => {
      const target = event.target as HTMLElement;
      const row = target.closest<HTMLElement>('tr[data-row]');
      if (!row) return;
      if (searching || target.closest('a, button, input, textarea')) {
        event.preventDefault();
        return;
      }
      dragging = row;
      row.classList.add('opacity-40');
      event.dataTransfer?.setData('text/plain', row.dataset.row ?? '');
      if (event.dataTransfer) event.dataTransfer.effectAllowed = 'move';
    });

    tbody.addEventListener('dragover', (event) => {
      if (!dragging) return;
      event.preventDefault();
      const next = tableRows()
        .filter((row) => row !== dragging)
        .find((row) => {
          const rect = row.getBoundingClientRect();
          return event.clientY < rect.top + rect.height / 2;
        });
      if (next) tbody.insertBefore(dragging, next);
      else tbody.append(dragging);
    });

    tbody.addEventListener('drop', (event) => event.preventDefault());

    tbody.addEventListener('dragend', () => {
      if (!dragging) return;
      dragging.classList.remove('opacity-40');
      dragging = null;
      arrange(cards, orderedIds());
      updateMoveButtons();
      void flush();
    });

    // ▲▼ (ponsel; tidak ada seret di layar sentuh).
    if (cards) {
      cards.addEventListener('click', (event) => {
        const button = (event.target as Element).closest<HTMLButtonElement>('[data-move]');
        if (!button || button.disabled || searching) return;
        const card = button.closest<HTMLElement>('[data-row]');
        if (!card) return;

        const direction = button.dataset.move;
        const sibling = direction === 'up' ? card.previousElementSibling : card.nextElementSibling;
        if (!(sibling instanceof HTMLElement) || !sibling.matches('[data-row]')) return;
        if (direction === 'up') cards.insertBefore(card, sibling);
        else cards.insertBefore(sibling, card);

        arrange(tbody, cardRows().map((row) => row.dataset.row!));
        updateMoveButtons();

        // Fokus tetap pada kartu yang dipindah; di ujung daftar tombolnya nonaktif.
        const same = card.querySelector<HTMLButtonElement>(`[data-move="${direction}"]`);
        (same && !same.disabled ? same : card.querySelector<HTMLButtonElement>('[data-move]:not(:disabled)'))?.focus();
        card.scrollIntoView({
          block: 'nearest',
          behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
        scheduleSave(saveDelay);
      });
    }

    updateMoveButtons();
  }

  // ── Aksi per project ──────────────────────────────────────────────────────

  const removeProject = async (id: string, title: string) => {
    const res = await call(`/admin/api/portfolio/${id}`, { method: 'DELETE' });
    if (!res.ok) return failure(res);

    document.querySelectorAll(`[data-row="${CSS.escape(id)}"]`).forEach((el) => el.remove());
    total = Math.max(0, total - 1);
    applyFilter();
    updateMoveButtons();

    notify(`“${title}” dihapus`, 'success', {
      duration: undoMs,
      action: {
        label: 'Urungkan',
        onClick: async () => {
          const restored = await call(`/admin/api/portfolio/${id}/restore`, { method: 'POST' });
          if (!restored.ok) return failure(restored);
          notify('Project dipulihkan');
          window.setTimeout(reload, 350);
        },
      },
    });
  };

  const run = async (button: HTMLButtonElement) => {
    const id = button.dataset.id;
    const action = button.dataset.action;
    if (!id || !action) return;

    button.disabled = true;
    try {
      if (action === 'delete') {
        const title = button.closest<HTMLElement>('[data-row]')?.dataset.title ?? 'Project';
        await removeProject(id, title);
        return;
      }

      if (action === 'duplicate') {
        const res = await call(`/admin/api/portfolio/${id}/duplicate`, { method: 'POST' });
        if (!res.ok) return failure(res);
        const row = await res.json();
        notify('Draft duplikat dibuat');
        location.href = `/admin/portfolio/${row.id}`;
        return;
      }

      const res = await call(`/admin/api/portfolio/${id}/${action === 'publish' ? 'publish' : 'archive'}`, { method: 'POST' });
      if (!res.ok) return failure(res);
      notify(action === 'publish' ? 'Dipublish' : 'Diarsipkan');
      window.setTimeout(reload, 400);
    } finally {
      // Hapus: tombolnya sudah tidak ada di DOM; aksi lain yang gagal bisa dicoba lagi.
      button.disabled = false;
    }
  };

  document.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('button[data-action]');
    if (button && !button.disabled) void run(button);
  });

  applyFilter();
  return { applyFilter, flush };
}
