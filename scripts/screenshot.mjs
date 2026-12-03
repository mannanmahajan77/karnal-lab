// Full-page screenshots of the running site at desktop and phone widths, plus console errors.
// Usage: npm run shots -- [paths or full URLs...]   (default: /)
//        npm run shots -- ref                         (the reference design, reference/homepage/index.html)
// Env: BASE (default http://localhost:4321), WIDTHS (default "1440,390"), OUT (default screenshots)
import { mkdirSync } from 'node:fs';
import { chromium } from 'playwright';

const base = process.env.BASE ?? 'http://localhost:4321';
const widths = (process.env.WIDTHS ?? '1440,390').split(',').map(Number);
const out = process.env.OUT ?? 'screenshots';
const paths = process.argv.slice(2).length ? process.argv.slice(2) : ['/'];
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
let failures = 0;
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  page.on('pageerror', (e) => errors.push(e.message));
  for (const p of paths) {
    errors.length = 0;
    const url = p === 'ref' ? new URL('../reference/homepage/index.html', import.meta.url).href : new URL(p, base).href;
    const res = await page.goto(url, { waitUntil: 'networkidle' });
    // Load lazy images now, so a full-page capture shows them.
    await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => i.setAttribute('loading', 'eager')));
    // Scroll through once so on-screen-only pieces (wheel, mosaics) have been seen, then back to the top.
    await page.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } window.scrollTo(0, 0); });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForFunction(() => [...document.images].every((i) => i.complete), null, { timeout: 15000 }).catch(() => console.log('  some images did not finish loading'));
    await page.waitForTimeout(2600); // let the page-load moment finish
    const name = (p === 'ref' ? 'reference' : p === '/' ? 'home' : p.replace(/^\/|\/$/g, '').replace(/[^a-z0-9]+/gi, '-')) + `-${width}.png`;
    await page.screenshot({ path: `${out}/${name}`, fullPage: true });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    console.log(`${res?.status() ?? 'file'} ${url} @${width} -> ${out}/${name}${overflow > 0 ? `  HORIZONTAL OVERFLOW ${overflow}px` : ''}`);
    if (overflow > 0) failures++;
    for (const e of errors) { console.log(`  console error: ${e}`); failures++; }
  }
  await page.close();
}
await browser.close();
process.exit(failures ? 1 : 0);
