// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Netlify target from CLAUDE.md (phase 7 sets up the project at this address).
export default defineConfig({
  site: 'https://karnal-lab.netlify.app',
  output: 'static',
  trailingSlash: 'never',
  // Inline every stylesheet: the CSS is small, and separate files blocked first paint on mobile.
  build: { format: 'file', inlineStylesheets: 'always' },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
