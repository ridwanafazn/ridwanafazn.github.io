// src/scripts/category-tabs.ts — filter kategori di /projects.
// Disaring di browser karena cache edge mengabaikan query string.

export function initCategoryTabs() {
  const tabs = document.getElementById('category-tabs');
  const rows = [...document.querySelectorAll<HTMLElement>('li[data-category]')];
  if (!tabs || rows.length === 0) return;
  const buttons = [...tabs.querySelectorAll<HTMLButtonElement>('[data-filter]')];
  const count = document.getElementById('project-count');

  const apply = (wanted: string) => {
    // Nilai tak dikenal di URL = tampilkan semua.
    const filter = buttons.some((b) => b.dataset.filter === wanted) ? wanted : '';
    let visible = 0;
    for (const row of rows) {
      // Animasi masuk hanya untuk muat pertama, jangan diputar ulang tiap ganti tab.
      row.classList.remove('ledger-enter');
      row.hidden = filter !== '' && row.dataset.category !== filter;
      if (row.hidden) continue;
      visible += 1;
      const index = row.querySelector('.ledger-index');
      if (index) index.textContent = String(visible).padStart(2, '0');
    }
    for (const button of buttons) button.setAttribute('aria-pressed', String(button.dataset.filter === filter));
    if (count) count.textContent = `${visible} proyek`;
    return filter;
  };

  tabs.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLButtonElement>('[data-filter]');
    if (!button) return;
    const filter = apply(button.dataset.filter ?? '');
    const url = new URL(location.href);
    if (filter) url.searchParams.set('kategori', filter);
    else url.searchParams.delete('kategori');
    history.replaceState(history.state, '', url);
  });

  tabs.hidden = false;
  const initial = new URL(location.href).searchParams.get('kategori');
  if (initial) apply(initial);
}
