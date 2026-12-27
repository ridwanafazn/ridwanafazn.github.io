// src/scripts/command-palette.ts — palet perintah admin (Ctrl/Cmd+K).
//
// Markup ada di AdminLayout: <dialog id="cmdk"> (modal asli: Esc, backdrop, dan
// latar inert gratis) berisi combobox + listbox, plus tombol #cmdk-open di header
// untuk layar sentuh yang tidak punya pintasan keyboard.

type Kind = 'Aksi' | 'Halaman' | 'Project';

interface Item {
  id: string;
  label: string;
  hint: string;
  kind: Kind;
  /** Kata tambahan yang ikut dicocokkan, tidak ditampilkan. */
  keywords: string;
  run: () => void;
}

interface ProjectLite {
  id: string;
  title: string;
  slug: string;
  role: string;
  status: string;
}

const PROJECTS_TTL_MS = 30_000;
const MAX_RESULTS = 12;
const MAX_IDLE_PROJECTS = 5;

export interface PaletteOptions {
  logout: () => void | Promise<void>;
}

/** Cocokkan semua kata; skor kecil = lebih relevan, -1 = tidak cocok. */
export function scoreItem(item: Pick<Item, 'label' | 'keywords'>, tokens: string[]): number {
  const label = item.label.toLowerCase();
  const hay = `${label} ${item.keywords.toLowerCase()}`;
  const words = label.split(/[\s\-_/]+/);
  let total = 0;
  for (const token of tokens) {
    if (!hay.includes(token)) return -1;
    total += label.startsWith(token) ? 0 : words.some((w) => w.startsWith(token)) ? 1 : label.includes(token) ? 2 : 3;
  }
  return total;
}

export function initCommandPalette({ logout }: PaletteOptions) {
  const dialog = document.getElementById('cmdk') as HTMLDialogElement | null;
  const input = document.getElementById('cmdk-input') as HTMLInputElement | null;
  const list = document.getElementById('cmdk-list');
  const note = document.getElementById('cmdk-note');
  const live = document.getElementById('cmdk-live');
  if (!dialog || !input || !list || !note || !live) return;

  const go = (href: string) => () => {
    location.href = href;
  };

  let pages: { href: string; label: string }[] = [];
  try {
    pages = JSON.parse(dialog.dataset.pages ?? '[]');
  } catch {
    // tanpa daftar halaman: aksi dan project tetap jalan
  }

  const staticItems: Item[] = [
    { id: 'a-new', label: 'Project baru', hint: 'Tambah karya', kind: 'Aksi', keywords: 'tambah buat new', run: go('/admin/portfolio/new') },
    { id: 'a-upload', label: 'Upload gambar', hint: 'Pustaka gambar', kind: 'Aksi', keywords: 'asset aset foto unggah', run: go('/admin/assets') },
    { id: 'a-unused', label: 'Gambar belum dipakai', hint: 'Bersihkan pustaka', kind: 'Aksi', keywords: 'unused yatim hapus', run: go('/admin/assets?filter=unused') },
    { id: 'a-site', label: 'Lihat situs', hint: 'Buka di tab baru', kind: 'Aksi', keywords: 'publik website beranda', run: () => window.open('/', '_blank', 'noopener') },
    { id: 'a-logout', label: 'Logout', hint: 'Keluar dari admin', kind: 'Aksi', keywords: 'keluar sign out', run: () => void logout() },
    ...pages.map<Item>((page) => ({
      id: `p-${page.href}`,
      label: page.label,
      hint: page.href,
      kind: 'Halaman',
      keywords: page.href,
      run: go(page.href),
    })),
  ];

  // ── Daftar project (dimuat saat pertama dibuka, lalu disegarkan tiap 30 dtk) ──
  let projects: Item[] = [];
  let projectsAt = 0;
  let projectsState: 'idle' | 'loading' | 'ok' | 'error' = 'idle';

  const loadProjects = async () => {
    if (projectsState === 'loading') return;
    if (projectsState === 'ok' && Date.now() - projectsAt < PROJECTS_TTL_MS) return;
    projectsState = 'loading';
    renderNote();
    try {
      const res = await fetch('/admin/api/portfolio?lite=1', { headers: { accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      const rows = (await res.json()) as ProjectLite[];
      projects = rows.map<Item>((row) => ({
        id: `j-${row.id}`,
        label: row.title,
        hint: `${row.status} · ${row.role}`,
        kind: 'Project',
        keywords: `${row.slug} ${row.role}`,
        run: go(`/admin/portfolio/${row.id}`),
      }));
      projectsAt = Date.now();
      projectsState = 'ok';
    } catch {
      projectsState = 'error';
    }
    if (dialog.open) {
      render(false);
      renderNote();
    }
  };

  // ── Render ──
  let results: Item[] = [];
  let active = 0;

  const search = (query: string): Item[] => {
    const tokens = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (tokens.length === 0) return [...staticItems, ...projects.slice(0, MAX_IDLE_PROJECTS)];
    return [...staticItems, ...projects]
      .map((item, order) => ({ item, order, score: scoreItem(item, tokens) }))
      .filter((entry) => entry.score >= 0)
      .sort((a, b) => a.score - b.score || a.order - b.order)
      .slice(0, MAX_RESULTS)
      .map((entry) => entry.item);
  };

  const optionId = (index: number) => `cmdk-opt-${index}`;

  const render = (resetActive: boolean) => {
    results = search(input.value);
    active = resetActive ? 0 : Math.min(active, Math.max(results.length - 1, 0));
    list.replaceChildren();

    const idle = input.value.trim() === '';
    let lastKind: Kind | '' = '';
    results.forEach((item, index) => {
      if (idle && item.kind !== lastKind) {
        const heading = document.createElement('li');
        heading.setAttribute('role', 'presentation');
        heading.className = 'px-4 pb-1 pt-2.5 font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-on-surface-variant';
        heading.textContent = item.kind;
        list.append(heading);
        lastKind = item.kind;
      }
      const option = document.createElement('li');
      option.id = optionId(index);
      option.dataset.index = String(index);
      option.setAttribute('role', 'option');
      option.setAttribute('aria-selected', String(index === active));
      option.className =
        'flex cursor-pointer items-center gap-3 px-4 py-2 text-sm text-on-background aria-selected:bg-accent/10 aria-selected:text-accent';

      const label = document.createElement('span');
      label.className = 'min-w-0 flex-1 truncate font-semibold';
      label.textContent = item.label;

      const hint = document.createElement('span');
      hint.className = 'hidden min-w-0 max-w-[45%] truncate text-[11px] text-on-surface-variant sm:inline';
      hint.textContent = item.hint;

      option.append(label, hint);
      if (!idle) {
        const tag = document.createElement('span');
        tag.className = 'shrink-0 border border-outline px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-on-surface-variant';
        tag.textContent = item.kind;
        option.append(tag);
      }
      list.append(option);
    });

    if (results.length === 0) {
      const empty = document.createElement('li');
      empty.setAttribute('role', 'presentation');
      empty.className = 'px-4 py-6 text-center text-sm text-on-surface-variant';
      empty.textContent = 'Tidak ada yang cocok';
      list.append(empty);
    }

    input.setAttribute('aria-activedescendant', results.length ? optionId(active) : '');
    live.textContent = results.length ? `${results.length} hasil` : 'Tidak ada hasil';
  };

  function renderNote() {
    note!.textContent =
      projectsState === 'loading'
        ? 'Memuat daftar project…'
        : projectsState === 'error'
          ? 'Daftar project tidak bisa dimuat (sesi habis? muat ulang halaman). Halaman dan aksi tetap bisa dipakai.'
          : '↑↓ pilih · Enter buka · Esc tutup';
  }

  const setActive = (next: number) => {
    list.querySelector('[aria-selected="true"]')?.setAttribute('aria-selected', 'false');
    active = next;
    const option = document.getElementById(optionId(next));
    option?.setAttribute('aria-selected', 'true');
    option?.scrollIntoView({ block: 'nearest' });
    input.setAttribute('aria-activedescendant', optionId(next));
  };

  const choose = (index: number) => {
    const item = results[index];
    if (!item) return;
    dialog.close();
    item.run();
  };

  // ── Interaksi ──
  input.addEventListener('input', () => render(true));

  input.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (results.length === 0) return;
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((active + step + results.length) % results.length);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(active);
    }
  });

  list.addEventListener('click', (event) => {
    const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
    if (option) choose(Number(option.dataset.index));
  });
  // mousemove, bukan mouseenter: menggulir daftar tidak boleh memindahkan pilihan.
  list.addEventListener('mousemove', (event) => {
    const option = (event.target as Element).closest<HTMLElement>('[role="option"]');
    const index = option ? Number(option.dataset.index) : -1;
    if (index >= 0 && index !== active) setActive(index);
  });

  // Klik di backdrop (target = dialog itu sendiri) menutup.
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  // Ctrl/Cmd+S di dalam palet tidak boleh menyimpan form di belakangnya.
  dialog.addEventListener('keydown', (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') {
      event.preventDefault();
      event.stopPropagation();
    }
  });

  // Dialog modal lain (pustaka gambar) sedang terbuka: jangan menumpuknya.
  const otherModalOpen = () =>
    [...document.querySelectorAll<HTMLElement>('[aria-modal="true"], dialog[open]')].some(
      (el) => el !== dialog && el.getClientRects().length > 0,
    );

  const open = () => {
    if (dialog.open || otherModalOpen()) return;
    document.getElementById('drawer')?.classList.add('hidden');
    input.value = '';
    dialog.showModal();
    render(true);
    renderNote();
    input.focus();
    void loadProjects();
  };

  document.addEventListener('keydown', (event) => {
    if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return;
    if (event.key.toLowerCase() !== 'k') return;
    if (!dialog.open && otherModalOpen()) return;
    event.preventDefault();
    if (dialog.open) dialog.close();
    else open();
  });

  document.getElementById('cmdk-open')?.addEventListener('click', open);

  const kbd = document.getElementById('cmdk-kbd');
  if (kbd && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent)) kbd.textContent = '⌘K';
}
