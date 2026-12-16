import type { APIRoute } from 'astro';
import { site } from '../content/home';

// Web app manifest: name and icons for "Add to Home Screen". Colors match design/tokens.json.
export const GET: APIRoute = () =>
  new Response(
    JSON.stringify({
      name: site.brand,
      short_name: site.brand,
      icons: [
        { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      ],
      theme_color: '#F6F4E1',
      background_color: '#F6F4E1',
      display: 'browser',
    }),
    { headers: { 'Content-Type': 'application/manifest+json' } },
  );
