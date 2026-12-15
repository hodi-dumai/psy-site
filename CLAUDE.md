# Сайт психолога Ольги Аксеновой (psy-site)

Статический сайт на **Astro** (без SSR, без фич хостинга), деплой — Netlify (deploy preview на каждый PR). Дизайн — Figma, файл `85ioj3vHk3HnwBAZbcApIa`, страница **v2**. Язык интерфейса и общения с владельцем — русский.

## Стек и команды
| Команда | Что делает |
|---|---|
| `npm run dev` | dev-сервер |
| `npm run build` | статическая сборка в `dist/` |
| `npm run preview` | предпросмотр сборки (порт 4321) |
| `npm run tokens` | `design/tokens.json` → `src/styles/tokens.css` (ручной запуск) |
| `npm run figma:snapshot` | принимает снимок Figma в `design/figma.json` (см. skill `figma-sync`) |

Node 22+. Шрифты self-host в `public/fonts` (Vend Sans SemiBold + Noto Sans; у Vend Sans нет кириллицы — кириллица рисуется Noto Sans, как в Figma).

## Правила
1. **Только через ветку и PR.** В `main` не коммитим; мержит Лев. Не пушить `.env` и токены (`.env` в `.gitignore`).
2. **Токены только через `design/tokens.json`** → `npm run tokens` → `src/styles/tokens.css`. `tokens.css` руками не править. В стилях — `var(--color-…)`, `var(--space-…)`, `var(--radius-…)`, `var(--layout-…)`, классы `.t-*` (адаптивные) и `.text-desktop-*` / `.text-mobile-*`.
3. **Тексты лендинга — только в `src/content/home.ts`**, не в разметке и не в Storyblok.
4. **Storyblok — только статьи блога** (`src/lib/posts.ts`). Нет `STORYBLOK_TOKEN` — используются `src/content/posts-local.ts`, сборка не падает.
5. **Компоненты `.astro` один к одному с Figma-компонентами**, имя файла = имя компонента. Секции главной — `src/components/sections/` (имя = имя фрейма).
6. **Figma только читаем.** Работать через figma-console (skill `figma-work`), официальный Figma MCP не тратить (лимит ~20/мес). REST API Figma на плане Starter не использовать.
7. Скрипты (`figma:snapshot`, `tokens`) только приносят/генерируют данные, код сайта сами не правят.
8. Обновление по макету — skill `figma-sync` («подтяни»).

## Таблица «Figma-компонент → файл»
| Figma | Файл |
|---|---|
| Button (Style=Dark/Accent/Outline) | `src/components/Button.astro` |
| NavLink (Size=Default/Large) | `src/components/NavLink.astro` |
| SectionHeading (Size=Desktop/Mobile) | `src/components/SectionHeading.astro` (размер адаптивный) |
| RoleItem | `src/components/RoleItem.astro` |
| FloatingContact | `src/components/FloatingContact.astro` |
| DiplomaCard (Size=Default/Featured) | `src/components/DiplomaCard.astro` |
| PostCard | `src/components/PostCard.astro` |
| ServiceCard | `src/components/ServiceCard.astro` |
| Header (Size, State=Closed/Open) | `src/components/Header.astro` (Open = мобильное меню) |
| Footer (Size=Desktop/Mobile) | `src/components/Footer.astro` |
| ProfileImage | `src/components/ProfileImage.astro` |
| CarouselArrow (Direction) | `src/components/CarouselArrow.astro` |
| CarouselDot (State) | `src/components/CarouselDot.astro` |
| CarouselControls | `src/components/CarouselControls.astro` (логика: `carousel.ts`) |
| DiplomaCarousel (frame, mobile) | `src/components/DiplomaCarousel.astro` |
| PostCarousel (frame, mobile) | `src/components/PostCarousel.astro` |

Фреймы страницы «Главная»: Hero, About, Education, BlogTeaser, Services, Contacts → `src/components/sections/<Имя>.astro`, собираются в `src/pages/index.astro`. «Меню — Mobile 390» = открытое состояние `Header`.

Страницы блога (`src/pages/blog/index.astro`, `[slug].astro`) — каркас: макетов нет.

## Структура
- `design/tokens.json` — токены из Figma Variables и текстовых стилей (источник правды для CSS).
- `design/figma.json` — снимок страницы v2 (имена, порядок, тексты, варианты, ссылки на переменные; без id и координат). Для git diff.
- `scripts/` — `build-tokens.mjs`, `figma-snapshot.mjs` (приёмник), `figma-extract.plugin.js` (код, выполняемый в Figma).
- `.claude/skills/` — `figma-sync`, `figma-work`.
- Брейкпоинт адаптива: 768px (ниже — Mobile 390, выше — Desktop 1440; контент максимум 1120px).
- Компоненты без размерных вариантов в Figma (RoleItem, ServiceCard, PostCard, DiplomaCard, FloatingContact) используют стили `Desktop/*` и на mobile — как в макете.
