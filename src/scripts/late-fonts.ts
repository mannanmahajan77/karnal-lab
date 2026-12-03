// Newsreader italic appears only in small journal names, often far down the page. Loading it with the
// other fonts put up to 100 KB on the critical path, so the faces are registered only once the visitor
// interacts or 2.5 s after load, whichever comes first; until then the browser slants the upright face.
// The faces are not forced to load: the browser fetches only the ranges the page actually uses.
import latin from '@fontsource-variable/newsreader/files/newsreader-latin-wght-italic.woff2?url';
import latinExt from '@fontsource-variable/newsreader/files/newsreader-latin-ext-wght-italic.woff2?url';

const faces: [string, string][] = [
  [latin, 'U+0000-00FF,U+0131,U+0152-0153,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0304,U+0308,U+0329,U+2000-206F,U+20AC,U+2122,U+2191,U+2193,U+2212,U+2215,U+FEFF,U+FFFD'],
  [latinExt, 'U+0100-02BA,U+02BD-02C5,U+02C7-02CC,U+02CE-02D7,U+02DD-02FF,U+0304,U+0308,U+0329,U+1D00-1DBF,U+1E00-1E9F,U+1EF2-1EFF,U+2020,U+20A0-20AB,U+20AD-20C0,U+2113,U+2C60-2C7F,U+A720-A7FF'],
];

const add = () =>
  faces.forEach(([url, unicodeRange]) => {
    const face = new FontFace('Newsreader Variable', `url(${url}) format('woff2')`, { style: 'italic', weight: '200 800', display: 'swap', unicodeRange });
    document.fonts.add(face);
  });

let done = false;
const once = () => {
  if (done) return;
  done = true;
  add();
};
const events = ['scroll', 'pointerdown', 'keydown', 'touchstart'] as const;
events.forEach((e) => addEventListener(e, once, { once: true, passive: true }));
const later = () => setTimeout(once, 2500);
if (document.readyState === 'complete') later();
else addEventListener('load', later, { once: true });
