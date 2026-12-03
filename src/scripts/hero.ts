// From Hero.astro; loaded on every page through site.ts, so it guards on its own elements.
import { reduceMotion } from './motion';
// Page-load moment: text rises, portrait slides in (CSS), and the underline draws as a fingered,
// wavy interface that settles into a smooth curve.
const path = document.getElementById('u-path') as SVGPathElement | null;
const shape = (amp: number) => {
  let d = '';
  for (let i = 0; i <= 80; i++) {
    const x = 4 + i * 4.9, t = x / 400;
    const y = 17 - 3 * t + amp * (Math.sin(t * 2 * Math.PI * 7) * 6 + Math.sin(t * 2 * Math.PI * 13 + 1.1) * 3.2) + (1 - amp) * Math.sin(t * Math.PI) * -2.5;
    d += (i ? ' L' : 'M') + x.toFixed(1) + ' ' + y.toFixed(2);
  }
  return d;
};
if (path) {
  if (reduceMotion()) path.setAttribute('d', shape(0));
  else {
    path.setAttribute('d', shape(1));
    const len = path.getTotalLength();
    path.style.strokeDasharray = String(len);
    path.style.strokeDashoffset = String(len);
    const t0 = performance.now() + 450;
    const step = (now: number) => {
      const t = Math.max(0, now - t0);
      const draw = Math.min(1, t / 900), settle = Math.min(1, Math.max(0, (t - 700) / 1400));
      path.setAttribute('d', shape(1 - (1 - Math.pow(1 - settle, 3))));
      path.style.strokeDashoffset = String(Math.pow(1 - draw, 3) * len);
      if (t < 2200) requestAnimationFrame(step);
      else { path.style.strokeDasharray = 'none'; path.setAttribute('d', shape(0)); }
    };
    requestAnimationFrame(step);
  }
}
