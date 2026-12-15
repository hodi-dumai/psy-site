import { defineConfig } from 'astro/config';

// Fully static site: no SSR, no hosting adapters.
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'https://example.com',
});
