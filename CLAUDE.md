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
  - `src/content/blog.ts` — blog texts and local sample posts. Future content files follow the same pattern (`src/content/<topic>.ts`).
- Never hardcode Russian strings in `.astro`/`.ts` outside `src/content/`.

## Rules
1. **Branch and PR only.** No commits to `main`; Lev merges. Never push `.env` or tokens (`.env` is in `.gitignore`).
2. **Tokens only through `design/tokens.json`** → `npm run tokens` → `src/styles/tokens.css`. Do not edit `tokens.css` by hand. In styles use `var(--color-…)`, `var(--space-…)`, `var(--radius-…)`, `var(--layout-…)` and the classes `.t-*` (responsive) and `.text-desktop-*` / `.text-mobile-*`.
3. **Landing texts only in `src/content/home.ts`**, not in markup and not in Storyblok.
4. **Storyblok only for blog posts** (`src/lib/posts.ts`). Without `STORYBLOK_TOKEN` the local samples in `src/content/blog.ts` are used and the build must not fail.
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
| CarouselArrow (Direction) | `src/components/CarouselArrow.astro` |
| CarouselDot (State) | `src/components/CarouselDot.astro` |
| CarouselControls | `src/components/CarouselControls.astro` (behavior: `carousel.ts`) |
| DiplomaCarousel (frame, mobile) | `src/components/DiplomaCarousel.astro` |
| PostCarousel (frame, mobile) | `src/components/PostCarousel.astro` |

Frames of the Home page (`Home-Desktop-1440`, `Home-Mobile-390`): Hero, About, Education, BlogTeaser, Services, Contacts → `src/components/sections/<Name>.astro`, assembled in `src/pages/index.astro`. The Menu-Mobile-390 frame is the open state of `Header`.

Blog pages (`src/pages/blog/index.astro`, `[slug].astro`) are a skeleton: there are no designs. The Figma `FloatingContact` component is intentionally not implemented (the floating button was removed on the owner's request); `FloatingContact` instances in the Home frames are hidden anyway.

Post tags (not in Figma): a post has `tags` (max 5, `src/lib/tags.ts`), shown as `TagBadge` badges under the article title and above the cover. A tag color is optional in the blog data; otherwise it is picked by tag position from the approved palette `TAG_COLORS`, which only combines existing Figma tokens.

## Layout of the repo
- `design/tokens.json` — tokens from Figma Variables and text styles (source of truth for CSS).
- `design/figma.json` — snapshot of page v2 (names, order, texts as written in Figma, variants, variable references; no ids or coordinates). Meant for `git diff`.
- `scripts/` — `build-tokens.mjs`, `figma-snapshot.mjs` (receiver), `figma-extract.plugin.js` (code executed inside Figma).
- `.claude/skills/` — `figma-sync`, `figma-work`.
- Responsive breakpoint: 768px (below = Mobile 390, above = Desktop 1440; content max width 1120px).
- Components without size variants in Figma (RoleItem, ServiceCard, PostCard, DiplomaCard) use `Desktop/*` styles on mobile too, as in the design.
