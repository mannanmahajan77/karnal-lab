// Data mosaic for lagoon panels: a faint dotted grid with small square cells in copper, sand and teal,
// densest toward one corner (data-mosaic = tl | tr | bl | br | right), seeded per panel (data-seed).
// A few cells twinkle while the panel is on screen; static under reduced motion.
import { onVisible, reduceMotion } from './motion';

type Cell = { x: number; y: number; col: string; a: number };
type Mosaic = { host: HTMLElement; cells: Cell[]; paint: (c: Cell) => void; r: () => number; visible: boolean };

const mulberry = (seed: number) => () => {
  let a = (seed = (seed + 0x6d2b79f5) | 0);
  a = Math.imul(a ^ (a >>> 15), 1 | a);
  a = (a + Math.imul(a ^ (a >>> 7), 61 | a)) ^ a;
  return ((a ^ (a >>> 14)) >>> 0) / 4294967296;
};
const PALETTE = ['#C08552', '#C08552', '#D9A574', '#F4E8D6', '#E6C7A1', '#2B5A64', '#0F2A31'];
const DOT = 'rgba(185,201,201,.14)';
const CELL = 13, GAP = 3;
const mosaics = new Map<HTMLElement, Mosaic>();

function build(host: HTMLElement): void {
  let c = host.querySelector<HTMLCanvasElement>(':scope > canvas.mosaic');
  if (!c) {
    c = document.createElement('canvas');
    c.className = 'mosaic';
    c.setAttribute('aria-hidden', 'true');
    host.prepend(c);
  }
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
  const ctx = c.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  const r = mulberry(Number(host.dataset.seed || 1));
  const mode = host.dataset.mosaic ?? 'tr';
  const cols = Math.ceil(w / CELL), rows = Math.ceil(h / CELL);
  const hot = (x: number, y: number) => {
    const u = x / cols, v = y / rows;
    const d: Record<string, number> = { tr: Math.hypot(1 - u, v), tl: Math.hypot(u, v), br: Math.hypot(1 - u, 1 - v), bl: Math.hypot(u, 1 - v), right: (1 - u) * 1.2 };
    return Math.max(0, 0.62 - (d[mode] ?? 1) * 0.78);
  };
  ctx.fillStyle = DOT;
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) ctx.fillRect(x * CELL + CELL / 2 - 0.75, y * CELL + CELL / 2 - 0.75, 1.5, 1.5);
  const cells: Cell[] = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    if (r() < hot(x, y) + 0.012) cells.push({ x, y, col: PALETTE[Math.floor(r() * PALETTE.length)]!, a: 0.55 + r() * 0.45 });
  }
  const paint = (cl: Cell) => {
    ctx.clearRect(cl.x * CELL, cl.y * CELL, CELL, CELL);
    ctx.fillStyle = DOT;
    ctx.fillRect(cl.x * CELL + CELL / 2 - 0.75, cl.y * CELL + CELL / 2 - 0.75, 1.5, 1.5);
    ctx.globalAlpha = cl.a; ctx.fillStyle = cl.col;
    ctx.fillRect(cl.x * CELL + GAP / 2, cl.y * CELL + GAP / 2, CELL - GAP, CELL - GAP);
    ctx.globalAlpha = 1;
  };
  cells.forEach(paint);
  const prev = mosaics.get(host);
  mosaics.set(host, { host, cells, paint, r, visible: prev?.visible ?? false });
}

const hosts = [...document.querySelectorAll<HTMLElement>('[data-mosaic]')];
hosts.forEach(build);
const ro = new ResizeObserver((entries) => entries.forEach((e) => build(e.target as HTMLElement)));
hosts.forEach((h) => {
  ro.observe(h);
  onVisible(h, (v) => { const m = mosaics.get(h); if (m) m.visible = v; });
});

if (!reduceMotion()) {
  setInterval(() => {
    mosaics.forEach((m) => {
      if (!m.visible || !m.cells.length) return;
      for (let k = 0; k < 2; k++) {
        const cl = m.cells[Math.floor(m.r() * m.cells.length)]!;
        cl.a = cl.a > 0.6 ? 0.18 + m.r() * 0.2 : 0.7 + m.r() * 0.3;
        m.paint(cl);
      }
    });
  }, 160);
}
