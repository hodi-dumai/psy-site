---
name: figma-sync
description: Pull design changes from Figma into the site code. Use when the user says the Figma design changed, or asks to sync, pull or update the site from Figma. Refreshes design/figma.json, reads the git diff and applies a recipe per change type.
---

# figma-sync

Goal: bring the code in line with the current Figma (page **v2**, file `85ioj3vHk3HnwBAZbcApIa`) with the smallest possible change and no guessing. Work happens on a branch and a PR; never change anything in Figma (read-only).

Language rule: code, comments, error messages and skills are English. Russian is allowed only in frontend texts, which live in `src/content/home.ts` / `src/content/blog.ts` and are referenced through English keys. Figma layer names (Russian) are quoted verbatim.

## Step 0. Preparation
1. Read `.claude/skills/figma-work/SKILL.md`. A connected **figma-console** is required (`figma_get_status` with `probe: true`). If it is missing, ask the user (install it, or use the official MCP with its limit). If the plugin says "Looking for…", ask the user to press Try again.
2. Make sure the working tree is clean and you are on a branch, not `main`: `git status`; if needed `git checkout -b sync/figma-<date>`.

## Step 1. Refresh the snapshot (the script only brings data)
1. Start in the background with Bash: `npm run figma:snapshot` (starts a receiver on localhost:9232, waits 3 minutes).
2. Immediately call `figma_execute` with the code of `scripts/figma-extract.plugin.js` (copy the whole file, `timeout: 60000`). The response `posted: 200` means the snapshot was written to `design/figma.json`.
3. Tokens: `figma_get_variables` (`format: full`, `resolveAliases: true`) and `figma_get_text_styles`. Compare with `design/tokens.json`. Differences are handled by recipe E below.

## Step 2. What changed
Run `git diff design/figma.json` (and `design/tokens.json`). Each entry is a node: `type`, `name`, `text`, `textStyle`, `component` (`Name / Variant`), `properties`, `fill`/`stroke`/`variables` (variable names), `hidden`. Children order = order on the page. Classify every changed chunk and apply its recipe.

## Recipes

**A. Text changed** (`text` or `properties.Title/Subtitle/Label/Description/...`)
→ find the string in `src/content/home.ts` (search for the old text) and replace it with the new one. Do not touch markup. Footer and menu texts are in `home.ts` too (`footer`, `mobileMenu`). If a text is hardcoded in a `.astro` file, move it to `home.ts` (blog-only texts: `src/content/blog.ts`).

**B. Section order changed** (children order in the "Главная — Desktop 1440" / "Mobile 390" frames)
→ reorder the section components in `src/pages/index.astro` the same way. Header/Footer live outside `<main>` in `BaseLayout.astro`; change them there.

**C. New instance of an existing component** (a new `INSTANCE` with `component: X`)
→ add an item to the matching array in `home.ts` (service cards `services.cards`, diplomas `education.diplomas`, roles `about.roles`, menu items `nav`, footer links `footer.links`) with the same fields as `properties`. Export a new image with `figma_export_assets` (PNG scale 2) → `cwebp -q 82` → `public/images/*.webp`. No markup change is needed: lists are rendered in loops. A removed instance means removing the item.

**D. New component** (a new `COMPONENT` / `COMPONENT_SET` in the "Компоненты" section)
→ create `src/components/<ExactFigmaName>.astro` (PascalCase = Figma name). Component properties = props. Variants (`Size=`, `State=`, `Style=`) = a prop with the same name. Styles: only CSS variables from `tokens.css` and the `.t-*` / `.text-desktop-*` classes (`textStyle` → class: `Desktop/H3` → `text-desktop-h3`). First line: `// Figma: <Name> (<variants>)`. Add a row to the "Figma component → file" table in `CLAUDE.md`. Take exact sizes/paddings from Figma with `figma_execute` (padding, itemSpacing, cornerRadius); do not guess.

**E. Tokens changed** (a color/spacing/radius/text style value, or `fill`/`variables` point to another variable)
→ change values **only** in `design/tokens.json`, then run `npm run tokens` (regenerates `src/styles/tokens.css`). If an element is bound to another variable, replace the `var(--…)` in that component's styles with the matching variable (`color/accent` → `--color-accent`, `space/24` → `--space-24`, `layout/desktop/page-x` → `--layout-desktop-page-x`). A new variable is a new `tokens.json` entry (with its `figmaId`).

**F. Element hidden/shown** (`hidden: true` appeared/disappeared)
→ hidden elements are not rendered (or stay `visually-hidden`, like the category in PostCard). If it became visible, add the output.

**G. Variant/state changed** (`properties.Style`, `Size`, `State`)
→ change the prop where the component is used (`<Button style="outline">`, `<DiplomaCard size="featured">`).

**H. New/renamed section frame on the page** (a top-level `FRAME` inside "Главная …")
→ new section: `src/components/sections/<Name>.astro` (name = frame name), wire it into `index.astro` in order, texts go to `home.ts` as a separate export. A rename means renaming the file, imports and the `CLAUDE.md` table row.

**I. Image changed** — look at the Figma preview of the node; if the photo is different, re-export it (see C). Without clear signs, leave images alone.

If you are not sure which recipe applies, or a change fits none of them, **stop and ask the user**; do not invent anything.

## Step 3. Verify
1. `npm run build` must pass.
2. Screenshots against Figma: `npm run preview`, Playwright at 1440 and 390 (full page; scroll the page first because images are `loading=lazy`). Reference: `figma_export_assets` of the frames "Главная — Desktop 1440", "Главная — Mobile 390", "Меню — Mobile 390" (ids may change; find them by name). Section heights should match Figma within ±10px.
3. Commit: **code and the updated `design/figma.json` (+ `design/tokens.json`, `src/styles/tokens.css`) go into one commit/PR**. Message (English): `sync: <what changed in Figma>`. Push to the same branch/PR. Do not merge, do not force-push.

## Rules
- Scripts only bring data; you edit the code by the recipes.
- Landing texts live only in `src/content/home.ts` (blog texts in `src/content/blog.ts`).
- Colors/spacing/radii/typography only through tokens (`design/tokens.json` → `tokens.css`); no raw hex or px where a variable exists.
- Never change anything in Figma.
