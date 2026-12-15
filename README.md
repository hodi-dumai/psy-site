# psy-site

This is my first website about me, psychologist Olga Aksenova. Astro, fully static. Development rules and the Figma component map are in [CLAUDE.md](CLAUDE.md).

```bash
npm install
npm run dev
npm run build
```

Optional environment variables: see `.env.example`.

## Blog and Storyblok

Posts come from Storyblok at build time (published, non-hidden only); the model, the publish webhook and the preview link format are described in [CLAUDE.md](CLAUDE.md#blog-data-storyblok).

Environment variables (`.env`, never committed):
- `STORYBLOK_ACCESS_TOKEN` — read token for the build (also set it in Netlify).
- `SITE_URL` — public site address, used for canonical links, `sitemap.xml` and `robots.txt`.

Preview link for editors: `https://<site>/blog/preview/<story id>?token=<Storyblok preview token>`.
