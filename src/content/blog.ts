// Blog-only frontend texts (Russian is fine here) plus local sample posts.
// The blog list title/subtitle come from blogTeaser in home.ts (single source).
// The sample posts are used while Storyblok is not configured (no STORYBLOK_ACCESS_TOKEN).
import type { RawPost } from '../lib/post-model';
import type { RichNode } from '../lib/richtext';

export const blogPage = {
  metaTitleSuffix: '— Ольга Аксенова',
  backLink: '← Все материалы',
  tagsLabel: 'Теги',
  relatedTitle: 'Читайте также',
  empty: 'Скоро здесь появятся статьи.',
  videoTitle: 'Видео',
  dateLocale: 'ru-RU',
  readingTime: (minutes: number) => `${minutes} мин чтения`,
};

export const previewPage = {
  metaTitle: 'Предпросмотр статьи',
  banner: 'Предпросмотр: так статья будет выглядеть на сайте.',
  hiddenBanner: 'Статья скрыта и на сайте не отображается.',
  loading: 'Загружаем статью…',
  missingParams: 'В ссылке нет номера статьи или токена.',
  unauthorized: 'Токен не подошёл. Проверьте ссылку.',
  notFound: 'Статья не найдена.',
  failed: 'Не удалось загрузить статью. Попробуйте обновить страницу.',
};

// Small builders to keep the sample bodies readable (Storyblok richtext shape).
const text = (t: string, marks?: { type: string; attrs?: Record<string, any> }[]): RichNode => ({ type: 'text', text: t, ...(marks ? { marks } : {}) });
const p = (t: string): RichNode => ({ type: 'paragraph', content: [text(t)] });
const h = (level: number, t: string): RichNode => ({ type: 'heading', attrs: { level }, content: [text(t)] });
const ul = (items: string[]): RichNode => ({ type: 'bullet_list', content: items.map((i) => ({ type: 'list_item', content: [p(i)] })) });
const quote = (t: string): RichNode => ({ type: 'blockquote', content: [p(t)] });
const video = (url: string, caption?: string): RichNode => ({ type: 'blok', attrs: { body: [{ component: 'youtube', url, caption }] } });
const doc = (...content: RichNode[]): RichNode => ({ type: 'doc', content });

// Tags: plain labels (max 5) get a color from the approved palette by position; use { label, color } to set one explicitly.
export const localPosts: RawPost[] = [
  {
    id: 'local-1',
    slug: 'prazdnik-svoimi-rukami',
    title: 'Праздник своими руками',
    tags: ['Видео с рекомендациями', { label: 'Забота о себе', color: 'outline' }],
    cover: '/images/post-1.webp',
    excerpt: 'Пример статьи-заглушки: как устроить себе маленький праздник без повода.',
    date: '2026-12-01',
    body: doc(
      p('Это локальный пример статьи. Настоящие статьи приезжают из Storyblok на этапе сборки.'),
      p('Абзацы набраны обычным размером, а ширина колонки ограничена, чтобы строки читались без усилий.'),
      h(2, 'Подзаголовок раздела'),
      ul(['Первый пункт списка', 'Второй пункт списка', 'Третий пункт списка']),
      quote('Цитата или важная мысль, которую стоит выделить отдельно от основного текста.'),
      video('https://www.youtube.com/watch?v=jNQXAC9IVRw', 'Пример встроенного видео'),
    ),
  },
  {
    id: 'local-2',
    slug: 'kak-navesti-poryadok-v-golove',
    title: 'Как навести порядок в голове',
    tags: ['Пошаговая инструкция'],
    cover: '/images/post-2.webp',
    excerpt: 'Пример статьи-заглушки: пошаговая инструкция.',
    date: '2026-11-20',
    body: doc(
      p('Это локальный пример статьи.'),
      p('Шаг 1. Выпишите всё, что крутится в голове. Шаг 2. Разделите на «могу изменить» и «не могу».'),
    ),
  },
];
