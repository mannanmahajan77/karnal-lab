// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Netlify target from CLAUDE.md (phase 7 sets up the project at this address).
export default defineConfig({
  site: 'https://karnal-lab.netlify.app',
  output: 'static',
  trailingSlash: 'never',
  build: { format: 'file' },
  integrations: [sitemap()],
  devToolbar: { enabled: false },
});
