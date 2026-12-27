// src/scripts/category-tabs.ts — filter kategori + pagination di /projects.
// Dikerjakan di browser karena cache edge mengabaikan query string.

const PER_PAGE = 10;
const PAGE_BUTTON =
  'min-w-10 cursor-pointer border border-outline px-3 py-2 font-mono text-[12px] uppercase tabular-nums text-on-surface-variant transition-colors hover:border-on-background hover:text-on-background focus-visible:outline-2 focus-visible:outline-accent disabled:cursor-default disabled:opacity-40 disabled:hover:border-outline aria-[current=page]:border-on-background aria-[current=page]:bg-on-background aria-[current=page]:text-background';

export function initCategoryTabs() {
  const tabs = document.getElementById('category-tabs');
  const pager = document.getElementById('pager');
  const rows = [...document.querySelectorAll<HTMLElement>('li[data-category]')];
  if (!tabs || !pager || rows.length === 0) return;
  const buttons = [...tabs.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const count = document.getElementById('project-count');
  let filter = '';
  let page = 1;

  const renderPager = (pages: number) => {
    const button = (label: string, target: number, name: string) => {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = PAGE_BUTTON;
      el.textContent = label;
      el.dataset.page = String(target);
      el.setAttribute('aria-label', name);
      el.disabled = target < 1 || target > pages;
      return el;
    };
    const numbers = Array.from({ length: pages }, (_, i) => {
      const el = button(String(i + 1), i + 1, `Halaman ${i + 1}`);
      if (i + 1 === page) el.setAttribute('aria-current', 'page');
      return el;
    });
    pager.replaceChildren(
      button('←', page - 1, 'Halaman sebelumnya'),
      ...numbers,
      button('→', page + 1, 'Halaman berikutnya'),
    );
    pager.hidden = pages < 2;
  };

  const render = () => {
    const matches = rows.filter((row) => filter === '' || row.dataset.category === filter);
    const pages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
    page = Math.min(Math.max(page, 1), pages);
    const start = (page - 1) * PER_PAGE;
    for (const row of rows) row.hidden = true;
    matches.slice(start, start + PER_PAGE).forEach((row, i) => {
      row.hidden = false;
      // Nomor berlanjut antar halaman: halaman 2 mulai dari 11.
      const index = row.querySelector('.ledger-index');
      if (index) index.textContent = String(start + i + 1).padStart(2, '0');
    });
    for (const el of buttons) el.setAttribute('aria-pressed', String(el.dataset.filter === filter));
    if (count) count.textContent = `${matches.length} proyek`;
    renderPager(pages);
  };

  // Sesudah klik: animasi masuk hanya untuk muat pertama, dan URL ikut diperbarui.
  const update = () => {
    for (const row of rows) row.classList.remove('ledger-enter');
    render();
    const url = new URL(location.href);
    if (filter) url.searchParams.set('kategori', filter);
    else url.searchParams.delete('kategori');
    if (page > 1) url.searchParams.set('halaman', String(page));
    else url.searchParams.delete('halaman');
    history.replaceState(history.state, '', url);
  };

  tabs.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-filter]');
    if (!button) return;
    filter = button.dataset.filter ?? '';
    page = 1;
    update();
  });

  pager.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-page]');
    if (!button || button.disabled) return;
    page = Number(button.dataset.page);
    update();
    pager.querySelector<HTMLButtonElement>('[aria-current="page"]')?.focus({ preventScroll: true });
    document.getElementById('project-filter')?.scrollIntoView({ block: 'start' });
  });

  // Nilai tak dikenal di URL = semua project, halaman 1.
  const params = new URL(location.href).searchParams;
  const wanted = params.get('kategori') ?? '';
  filter = buttons.some((b) => b.dataset.filter === wanted) ? wanted : '';
  page = Math.trunc(Number(params.get('halaman'))) || 1;
  tabs.hidden = false;
  render();
}
