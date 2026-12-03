// From HighThroughput.astro; loaded on every page through site.ts, so it guards on its own elements.
import { reduceMotion } from './motion';
document.querySelectorAll<SVGSVGElement>('svg.dia.ht').forEach((ht) => {
  const wells = [...ht.querySelectorAll('.well')];
  const host = ht.closest('[data-play]') ?? ht;
  if (reduceMotion()) { wells.forEach((w) => w.classList.add('done')); ht.classList.add('grown', 'think'); return; }
  let step = 0;
  const tick = () => {
    if (host.classList.contains('play')) {
      const w = wells[step];
      if (w) { w.classList.add('on'); setTimeout(() => { w.classList.remove('on'); w.classList.add('done'); }, 380); }
      if (step === wells.length + 1) ht.classList.add('grown');
      if (step === wells.length + 6) ht.classList.add('think');
      if (step === wells.length + 22) { ht.classList.remove('grown', 'think'); wells.forEach((x) => x.classList.remove('done', 'on')); step = -3; }
      step++;
    }
    setTimeout(tick, 140);
  };
  tick();
});
