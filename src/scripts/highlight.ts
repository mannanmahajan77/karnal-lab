// From Highlight.astro; loaded on every page through site.ts, so it guards on its own elements.
import { reduceMotion, watchPlay } from './motion';
const player = document.getElementById('player');
if (player) {
  watchPlay(player);
  const times = JSON.parse(player.dataset.times ?? '{}') as Record<string, string[]>;
  const steps = [...player.querySelectorAll<HTMLButtonElement>('.pl-step')];
  const btn = player.querySelector<HTMLButtonElement>('.pl-play')!;
  let frame = 0;
  let playing = !reduceMotion();
  const show = (i: number) => {
    frame = i;
    player.querySelectorAll('[data-stage]').forEach((stage) => [...stage.querySelectorAll('img')].forEach((im, k) => im.classList.toggle('on', k === i)));
    player.querySelectorAll<HTMLOutputElement>('output[data-probe]').forEach((o) => { o.textContent = `t = ${times[o.dataset.probe!]?.[i] ?? ''}`; });
    steps.forEach((b, k) => { b.classList.toggle('on', k === i); b.setAttribute('aria-pressed', String(k === i)); });
  };
  const setPlaying = (on: boolean) => {
    playing = on;
    btn.setAttribute('aria-label', on ? 'Pause' : 'Play');
    btn.classList.toggle('paused', !on);
  };
  btn.addEventListener('click', () => setPlaying(!playing));
  steps.forEach((b, i) => b.addEventListener('click', () => { setPlaying(false); show(i); }));
  setPlaying(playing);
  setInterval(() => { if (playing && player.classList.contains('play')) show((frame + 1) % steps.length); }, 1400);
}
