// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';

// SITE_URL comes from .env (see .env.example) or the build environment
const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');

// https://astro.build/config
export default defineConfig({
  site: SITE_URL || 'http://localhost:4321',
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