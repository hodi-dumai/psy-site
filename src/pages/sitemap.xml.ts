import type { APIRoute } from 'astro';
import { getPosts } from '../lib/posts';

// Hidden and unpublished posts are not in getPosts(), so they never appear here.
export const GET: APIRoute = async ({ site }) => {
  const base = site!.origin;
  const posts = await getPosts();
  const entries = [
    { loc: `${base}/` },
    { loc: `${base}/blog/` },
    ...posts.map((p) => ({ loc: `${base}/blog/${p.slug}/`, lastmod: p.date?.slice(0, 10) })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map((e) => `  <url><loc>${e.loc}</loc>${e.lastmod ? `<lastmod>${e.lastmod}</lastmod>` : ''}</url>`)
    .join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
