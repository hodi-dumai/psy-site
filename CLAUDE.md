# psy-site — website of psychologist Olga Aksenova

Fully static **Astro** site (no SSR, no hosting features), deployed on Netlify (deploy preview per PR). Design lives in Figma, file `85ioj3vHk3HnwBAZbcApIa`, page **v2**.

## Stack and commands
| Command | What it does |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | static build into `dist/` |
| `npm run preview` | preview the build (port 4321) |
| `npm run tokens` | `design/tokens.json` → `src/styles/tokens.css` (manual run) |
| `npm run figma:snapshot` | receives a Figma snapshot into `design/figma.json` (see skill `figma-sync`) |

Node 22+. Fonts are self-hosted in `public/fonts` (Vend Sans SemiBold + Noto Sans; Vend Sans has no Cyrillic, so Cyrillic is rendered by Noto Sans, same as in Figma).

## Language rules
- The user chats with the agent in Russian; the agent may answer in Russian in chat.
- **Everything in the repo is English only**: code, identifiers, comments, error and log messages, scripts, skills, CLAUDE.md, README, commit messages and PR descriptions.
- **Russian is allowed only as frontend text** (what visitors read, including aria-labels and alt texts). Such texts live **only** in content files and are referenced from components through English keys:
  - `src/content/home.ts` — landing texts and shared UI strings (`ui`);
  - `src/content/blog.ts` — blog texts and local sample posts; `src/content/notFound.ts` — 404 texts. Future content files follow the same pattern (`src/content/<topic>.ts`).
- Never hardcode Russian strings in `.astro`/`.ts` outside `src/content/`.

## Rules
1. **Branch and PR only.** No commits to `main`; Lev merges. Never push `.env` or tokens (`.env` is in `.gitignore`).
2. **Tokens only through `design/tokens.json`** → `npm run tokens` → `src/styles/tokens.css`. Do not edit `tokens.css` by hand. In styles use `var(--color-…)`, `var(--space-…)`, `var(--radius-…)`, `var(--layout-…)` and the classes `.t-*` (responsive) and `.text-desktop-*` / `.text-mobile-*`.
3. **Landing texts only in `src/content/home.ts`**, not in markup and not in Storyblok.
4. **Storyblok only for blog posts** (`src/lib/posts.ts`). Without `STORYBLOK_ACCESS_TOKEN` the local samples in `src/content/blog.ts` are used and the build must not fail.
5. **`.astro` components map one to one to Figma components**; the file name equals the component name. Home page sections live in `src/components/sections/` (name = frame name).
6. **Figma is read-only.** Work through figma-console (skill `figma-work`); do not spend the official Figma MCP (limit ~20/month). Do not use the Figma REST API on the Starter plan.
7. Scripts (`figma:snapshot`, `tokens`) only bring/generate data; they never edit site code.
8. To update the site from the design, use the skill `figma-sync`.

## Figma component → file
| Figma | File |
|---|---|
| Button (Style=Dark/Accent/Outline) | `src/components/Button.astro` |
| NavLink (Size=Default/Large) | `src/components/NavLink.astro` |
| SectionHeading (Size=Desktop/Mobile) | `src/components/SectionHeading.astro` (responsive size) |
| RoleItem | `src/components/RoleItem.astro` |
| DiplomaCard (Size=Default/Featured) | `src/components/DiplomaCard.astro` |
| PostCard | `src/components/PostCard.astro` |
| ServiceCard | `src/components/ServiceCard.astro` |
| Header (Size, State=Closed/Open) | `src/components/Header.astro` (Open = mobile menu) |
| Footer (Size=Desktop/Mobile) | `src/components/Footer.astro` |
| ProfileImage | `src/components/ProfileImage.astro` |
| TagBadge (Color=Dark/Accent/Brown/Soft/Outline) | `src/components/TagBadge.astro` (styles in `src/styles/blog.css`) |
| PostMeta | `src/components/PostMeta.astro` |
| PostListItem | `src/components/PostListItem.astro` |
| CarouselArrow (Direction) | `src/components/CarouselArrow.astro` |
| CarouselDot (State) | `src/components/CarouselDot.astro` |
| CarouselControls | `src/components/CarouselControls.astro` (behavior: `carousel.ts`) |
| DiplomaCarousel (frame, mobile) | `src/components/DiplomaCarousel.astro` |
| PostCarousel (frame, mobile) | `src/components/PostCarousel.astro` |

Frames of the Home page (`Home-Desktop-1440`, `Home-Mobile-390`): Hero, About, Education, BlogTeaser, Services, Contacts → `src/components/sections/<Name>.astro`, assembled in `src/pages/index.astro`. The Menu-Mobile-390 frame is the open state of `Header`.

Blog frames (`Blog-Desktop-1440`, `Blog-Mobile-390`, `Article-Desktop-1440`, `Article-Mobile-390`; components `TagBadge`, `PostMeta`, `PostListItem` in the `Blog-Components` section) → `src/pages/blog/index.astro`, `src/pages/blog/[slug].astro`. The article markup is one HTML string (`src/lib/article-html.ts`) used by both the static page and the preview. The Figma `FloatingContact` component was removed from the design and the site.

### Blog data (Storyblok)
- Space `297240259859308`. Content type `post` inside the `blog` folder (URL `/blog/<slug>`); nestable blocks `tag` (`label`, optional `color` = palette name) and `youtube` (`url`, `caption`). Post fields: `title`, `tags` (blocks `tag`, max 5), `cover` (vertical image without text for the post card), `banner` (optional wide image on top of the article and for Open Graph; when empty the cover is cropped around its Storyblok focal point via the image service, see `src/lib/images.ts`), `excerpt`, `reading_time` (optional minutes, else words / 180), `body` (richtext, may contain `youtube` blocks), `hidden` (boolean, default false). The date is the story `first_published_at`.
- Build reads **published, non-hidden** posts with `STORYBLOK_ACCESS_TOKEN` (`src/lib/posts.ts`). A Storyblok webhook "Story published/unpublished" calls a Netlify build hook, so the site rebuilds in about a minute. Without the token the local samples in `src/content/blog.ts` are used.
- Richtext → HTML is our own small renderer (`src/lib/richtext.ts`, everything is escaped), shared by the build and the browser.
- Tags: max 5 (`src/lib/tags.ts`); color is optional per tag, otherwise picked by position from the palette `TAG_COLORS`, which only combines existing Figma tokens.
- Preview: `/blog/preview/<id>?token=<preview token>` (also `?id=`; Netlify rewrites `/blog/preview/*` to one static page, status 200, `noindex`). The browser fetches the draft (`version=draft`, so unpublished and hidden posts work) and renders it with the same code. The token lives only in the link, never in the bundle. `astro preview` and `astro dev` do not apply the rewrite: use `?id=` locally.
- SEO: canonical + Open Graph in `BaseLayout.astro`, `sitemap.xml` and `robots.txt` are generated (`SITE_URL` must be set); hidden posts and the preview are excluded.
- `src/pages/404.astro` is a placeholder (no design yet); its texts are in `src/content/notFound.ts`.

## Layout of the repo
- `design/tokens.json` — tokens from Figma Variables and text styles (source of truth for CSS).
- `design/figma.json` — snapshot of page v2 (names, order, texts as written in Figma, variants, variable references; no ids or coordinates). Meant for `git diff`.
- `scripts/` — `build-tokens.mjs`, `figma-snapshot.mjs` (receiver), `figma-extract.plugin.js` (code executed inside Figma).
- `brand/` — logo sources and exports (wordmark, crossroads icon, avatars, Open Graph image), all generated by `brand/build.py`; see `brand/README.md`. Header and footer inline `src/assets/wordmark*.svg`; favicons, manifest icons and `og-image.png` live in `public/`, the manifest is `src/pages/site.webmanifest.ts`.
- `.claude/skills/` — `figma-sync`, `figma-work`.
- Responsive breakpoint: 768px (below = Mobile 390, above = Desktop 1440; content max width 1120px).
- Components without size variants in Figma (RoleItem, ServiceCard, PostCard, DiplomaCard) use `Desktop/*` styles on mobile too, as in the design.
