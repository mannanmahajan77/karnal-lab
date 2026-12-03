// From PublicationList.astro; loaded on every page through site.ts, so it guards on its own elements.
type Key = 'type' | 'topic';
const fold = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

document.querySelectorAll<HTMLElement>('[data-pubs]').forEach((root) => {
  const rows = [...root.querySelectorAll<HTMLElement>('.pub')];
  const chips = [...root.querySelectorAll<HTMLButtonElement>('.filter')];
  const groups = [...root.querySelectorAll<HTMLElement>('.yg')];
  const input = root.querySelector<HTMLInputElement>('[data-q]');
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const empty = root.querySelector<HTMLElement>('[data-empty]');
  const clears = [...root.querySelectorAll<HTMLButtonElement>('[data-clear]')];
  const shownEls = [...root.querySelectorAll<HTMLElement>('[data-shown]')];
  const bibAll = root.querySelector<HTMLAnchorElement>('[data-bib-all]');
  const keys = [...new Set(chips.map((c) => c.dataset.k as Key))];
  const state: Record<Key, string> & { q: string } = { type: 'all', topic: 'all', q: '' };

  const matches = (row: HTMLElement, s: typeof state) => {
    if (s.type !== 'all' && row.dataset.type !== s.type) return false;
    if (s.topic !== 'all' && !(row.dataset.topics ?? '').split('|').includes(s.topic)) return false;
    const terms = fold(s.q).split(/\s+/).filter(Boolean);
    return terms.every((t) => (row.dataset.text ?? '').includes(t));
  };

  let announceTimer = 0;
  const render = (announce: boolean) => {
    let shown = 0;
    rows.forEach((row) => {
      const on = matches(row, state);
      // Rows that come back rise in; rows already showing stay still while typing.
      if (on && row.hidden) { row.classList.remove('rise'); void row.offsetWidth; row.classList.add('rise'); }
      row.hidden = !on;
      if (on) shown++;
    });
    groups.forEach((g) => { g.hidden = !g.querySelector('.pub:not([hidden])'); });
    // Each chip counts what it would show, given the other filters and the search.
    chips.forEach((c) => {
      const k = c.dataset.k as Key;
      const v = c.dataset.v ?? 'all';
      const n = rows.filter((r) => matches(r, { ...state, [k]: v })).length;
      c.querySelector('[data-n]')!.textContent = String(n);
      c.classList.toggle('zero', n === 0);
      c.setAttribute('aria-pressed', String(state[k] === v));
    });
    shownEls.forEach((el) => { el.textContent = String(shown); });
    if (empty) empty.hidden = shown > 0;
    const active = state.q.trim() !== '' || keys.some((k) => state[k] !== 'all');
    clears.forEach((b) => b.classList.toggle('on', active));
    if (announce) {
      clearTimeout(announceTimer);
      announceTimer = window.setTimeout(() => { status.textContent = `${shown} publication${shown === 1 ? '' : 's'} shown`; }, input ? 450 : 0);
    }
  };

  const writeUrl = () => {
    const url = new URL(location.href);
    keys.forEach((k) => (state[k] === 'all' ? url.searchParams.delete(k) : url.searchParams.set(k, state[k])));
    if (input) state.q.trim() ? url.searchParams.set('q', state.q.trim()) : url.searchParams.delete('q');
    history.replaceState(null, '', url);
  };

  // Start from the URL.
  const params = new URL(location.href).searchParams;
  keys.forEach((k) => {
    const v = params.get(k);
    if (v && chips.some((c) => c.dataset.k === k && c.dataset.v === v)) state[k] = v;
  });
  if (input) { state.q = params.get('q') ?? ''; input.value = state.q; }
  if (keys.some((k) => state[k] !== 'all') || state.q) render(false);

  chips.forEach((c) => c.addEventListener('click', () => {
    state[c.dataset.k as Key] = c.dataset.v ?? 'all';
    render(true); writeUrl();
  }));
  input?.addEventListener('input', () => { state.q = input.value; render(true); writeUrl(); });
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && input.value) { e.preventDefault(); input.value = ''; state.q = ''; render(true); writeUrl(); }
  });
  clears.forEach((b) => b.addEventListener('click', () => {
    state.type = 'all'; state.topic = 'all'; state.q = '';
    if (input) input.value = '';
    render(true); writeUrl();
    (input ?? chips[0])?.focus();
  }));
  if (input) {
    document.addEventListener('keydown', (e) => {
      const t = e.target as HTMLElement;
      if (e.key !== '/' || e.metaKey || e.ctrlKey || e.altKey || t.closest('input, textarea, select, [contenteditable]')) return;
      e.preventDefault(); input.focus(); input.select();
    });
  }

  // BibTeX for the rows shown; without JS the link serves the whole file.
  bibAll?.addEventListener('click', (e) => {
    e.preventDefault();
    const text = rows.filter((r) => !r.hidden).map((r) => r.querySelector<HTMLElement>('[data-bib]')?.dataset.copy ?? '').filter(Boolean).join('\n\n');
    const url = URL.createObjectURL(new Blob([text + '\n'], { type: 'application/x-bibtex' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: bibAll.getAttribute('download') ?? 'publications.bib' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });

  // Cite and BibTeX copy their text; the label confirms without changing the button's width.
  root.addEventListener('click', async (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('.copy');
    if (!b || b.dataset.busy) return;
    const was = b.textContent ?? '';
    b.dataset.busy = '1';
    b.style.minWidth = `${b.offsetWidth}px`;
    try { await navigator.clipboard.writeText(b.dataset.copy ?? ''); b.textContent = 'Copied'; status.textContent = `${was === 'Cite' ? 'Citation' : 'BibTeX'} copied`; }
    catch { b.textContent = 'Copy failed'; }
    setTimeout(() => { b.textContent = was; delete b.dataset.busy; }, 1600);
  });
});
