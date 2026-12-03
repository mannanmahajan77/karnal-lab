// From news.astro; loaded on every page through site.ts, so it guards on its own elements.
const root = document.querySelector<HTMLElement>('[data-news]');
if (root) {
  const chips = [...root.querySelectorAll<HTMLButtonElement>('.filter')];
  const items = [...root.querySelectorAll<HTMLElement>('.item')];
  const status = root.querySelector<HTMLElement>('[data-status]')!;
  const apply = (t: string, announce: boolean) => {
    chips.forEach((c) => c.setAttribute('aria-pressed', String(c.dataset.t === t)));
    let n = 0;
    items.forEach((i) => { i.hidden = t !== 'all' && i.dataset.type !== t; if (!i.hidden) n++; });
    if (announce) status.textContent = `${n} item${n === 1 ? '' : 's'} shown`;
  };
  const fromUrl = new URL(location.href).searchParams.get('type');
  if (fromUrl && chips.some((c) => c.dataset.t === fromUrl)) apply(fromUrl, false);
  chips.forEach((c) => c.addEventListener('click', () => {
    const t = c.dataset.t ?? 'all';
    apply(t, true);
    const url = new URL(location.href);
    t === 'all' ? url.searchParams.delete('type') : url.searchParams.set('type', t);
    history.replaceState(null, '', url);
  }));
}
