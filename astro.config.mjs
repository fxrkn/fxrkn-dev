// @ts-check
import { defineConfig } from 'astro/config';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';

// https://astro.build/config
export default defineConfig({
  site: 'https://fxrkn.dev',
  output: 'server',
  integrations: [react()],

  i18n: {
    locales: ['en', 'tr'],
    defaultLocale: 'en',
    // manual: Astro's i18n middleware would 404 every page without a /en or /tr prefix
    // (/admin, /cv). Language routing is done by our [lang] pages (isLang check).
    routing: 'manual'
  },

  // Temporary: Worker will redirect by browser language later
  redirects: {
    '/': '/en/'
  },

  vite: {
    plugins: [tailwindcss()]
  },

  // passthrough: no paid Cloudflare Images transforms; images are prepared before upload
  adapter: cloudflare({ imageService: 'passthrough' })
});