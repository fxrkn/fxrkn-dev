// @ts-check
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import react from '@astrojs/react';

import tailwindcss from '@tailwindcss/vite';

import cloudflare from '@astrojs/cloudflare';

// SITE_URL comes from .env (see .env.example) or the build environment
const { SITE_URL } = loadEnv(process.env.NODE_ENV ?? 'development', process.cwd(), '');

// A production build without SITE_URL has no canonical / og:url tags: warn, but do not fail
if (!SITE_URL && process.argv.includes('build')) {
  console.warn('\n[warning] SITE_URL is not set: the build will have no canonical or Open Graph URLs. Set it in .env or the build environment.\n');
}

// https://astro.build/config
export default defineConfig({
  // undefined when unset: Astro.site is then empty and the layout skips canonical / og:url
  site: SITE_URL || undefined,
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