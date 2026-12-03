// Shared helpers for the islands: reduced motion and "only while on screen".
export const reduceMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

type Callback = (visible: boolean, el: Element) => void;
const callbacks = new WeakMap<Element, Callback[]>();
let io: IntersectionObserver | undefined;

/** Calls cb(true) when at least 18% of el is on screen and cb(false) when it leaves (as in the reference). */
export function onVisible(el: Element, cb: Callback): void {
  io ??= new IntersectionObserver(
    (entries) => entries.forEach((e) => callbacks.get(e.target)?.forEach((f) => f(e.isIntersecting, e.target))),
    { threshold: 0.18 },
  );
  const list = callbacks.get(el);
  if (list) list.push(cb);
  else { callbacks.set(el, [cb]); io.observe(el); }
}

/** Adds .in once seen, and toggles .play while visible on [data-play] elements. */
export function watchPlay(el: Element): void {
  onVisible(el, (v) => {
    if (v) el.classList.add('in');
    if (el.hasAttribute('data-play')) el.classList.toggle('play', v);
  });
}
