// Buttons with data-copy-email copy the address. The first <span> inside shows "Copied", then its own text again;
// the .done class swaps the copy icon for a check. Wired once per page, however many buttons there are.
document.querySelectorAll<HTMLButtonElement>('[data-copy-email]').forEach((b) => {
  const label = b.querySelector('span');
  const was = label?.textContent ?? '';
  b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copyEmail ?? ''); b.classList.add('done'); if (label) label.textContent = 'Copied'; }
    catch { if (label) label.textContent = 'Copy failed'; }
    setTimeout(() => { b.classList.remove('done'); if (label) label.textContent = was; }, 1800);
  });
});
