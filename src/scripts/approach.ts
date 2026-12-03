// From Approach.astro; loaded on every page through site.ts, so it guards on its own elements.
import { onVisible } from './motion';
const wheel = document.getElementById('wheel');
if (wheel) onVisible(wheel, (v) => { if (v) wheel.classList.add('in'); });
