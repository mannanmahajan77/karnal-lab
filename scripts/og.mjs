// npm run og: captures every Open Graph card into public/og/<slug>.jpg from the running dev server.
// Run it after changing a page's title or the content a card shows (src/lib/og.ts), then commit the images.
// Needs `npm run dev` running; BASE overrides the address (default http://localhost:4321).
import { chromium } from 'playwright';
import { mkdirSync, readFileSync } from 'node:fs';
import { parse } from 'yaml';

const BASE = process.env.BASE ?? 'http://localhost:4321';
const threads = parse(readFileSync('content/research.yaml', 'utf8')).threads.map((t) => `research-${t.slug}`);
const slugs = ['home', 'research', ...threads, 'people', 'publications', 'news', 'join', 'contact'];

mkdirSync('public/og', { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, reducedMotion: 'reduce' });
let failed = 0;
for (const slug of slugs) {
  const res = await page.goto(`${BASE}/og/${slug}`, { waitUntil: 'networkidle' });
  if (!res?.ok()) { console.log(`skip ${slug}: ${res?.status()}`); failed++; continue; }
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map((i) => (i.complete ? null : new Promise((r) => { i.onload = i.onerror = r; }))));
  });
  await page.waitForTimeout(400); // mosaic canvas
  await page.locator('[data-og]').screenshot({ path: `public/og/${slug}.jpg`, type: 'jpeg', quality: 88 });
  console.log(`public/og/${slug}.jpg`);
}
await browser.close();
process.exit(failed ? 1 : 0);
