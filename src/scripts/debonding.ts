// From Debonding.astro; loaded on every page through site.ts, so it guards on its own elements.
import { reduceMotion } from './motion';
document.querySelectorAll<SVGSVGElement>('svg.dia.deb').forEach((svg) => {
  const probe = svg.querySelector<SVGGElement>('.probe')!;
  const neck = svg.querySelector<SVGRectElement>('.neck')!;
  const curve = svg.querySelector<SVGPathElement>('.curve')!;
  const dot = svg.querySelector<SVGCircleElement>('.dot')!;
  const mfs = [...svg.querySelectorAll('.mf')];
  const host = svg.closest('[data-play]') ?? svg;
  const len = curve.getTotalLength();
  const at = (p: number) => {
    const lift = p < 0.85 ? Math.min(1, p / 0.7) : 1 - (p - 0.85) / 0.15;
    probe.style.transform = `translateY(${-24 * lift}px)`;
    neck.style.transform = `scaleY(${p < 0.62 ? Math.min(1, p / 0.55) : 0})`;
    const pt = curve.getPointAtLength(Math.min(1, p / 0.85) * len);
    dot.setAttribute('cx', pt.x.toFixed(1)); dot.setAttribute('cy', pt.y.toFixed(1));
    const f = p < 0.22 ? 0 : p < 0.45 ? 1 : 2;
    mfs.forEach((m, i) => m.setAttribute('opacity', i === f ? '1' : '0'));
  };
  if (reduceMotion()) { at(0.42); return; }
  at(0);
  const p0 = performance.now();
  const loop = (now: number) => { if (host.classList.contains('play')) at(((now - p0) % 4200) / 4200); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
});
