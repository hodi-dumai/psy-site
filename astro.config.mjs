import { defineConfig } from 'astro/config';

// Полностью статический сайт: без SSR и адаптеров хостинга.
export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'https://example.com',
});
