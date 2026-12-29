// src/scripts/category-tabs.ts — filter kategori + pagination di /projects.
// Dikerjakan di browser karena cache edge mengabaikan query string.

const PER_PAGE = 10;
const PAGE_BUTTON = 'page-btn';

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
      const el = button(String(i + 1), i + 1, `Page ${i + 1}`);
      if (i + 1 === page) el.setAttribute('aria-current', 'page');
      return el;
    });
    pager.replaceChildren(
      button('Prev', page - 1, 'Previous page'),
      ...numbers,
      button('Next', page + 1, 'Next page'),
    );
    pager.hidden = pages < 2;
  };

  const render = () => {
    const matches = rows.filter((row) => filter === '' || row.dataset.category === filter);
    const pages = Math.max(1, Math.ceil(matches.length / PER_PAGE));
    page = Math.min(Math.max(page, 1), pages);
    const start = (page - 1) * PER_PAGE;
    for (const row of rows) row.hidden = true;
    for (const row of matches.slice(start, start + PER_PAGE)) row.hidden = false;
    for (const el of buttons) el.setAttribute('aria-pressed', String(el.dataset.filter === filter));
    if (count) count.textContent = `${matches.length} projects`;
    renderPager(pages);
  };

  // Sesudah klik, URL ikut diperbarui supaya bisa dibagikan.
  const update = () => {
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
