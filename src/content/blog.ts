// Blog-only frontend texts (Russian is fine here) plus local sample posts.
// The blog list title/subtitle come from blogTeaser in home.ts (single source).
// The sample posts are used while Storyblok is not configured (no STORYBLOK_TOKEN).
import type { Post } from '../lib/posts';

export const blogPage = {
  metaTitleSuffix: '— Ольга Аксенова',
  backLink: '← Все материалы',
};

export const localPosts: Post[] = [
  {
    slug: 'prazdnik-svoimi-rukami',
    title: 'Праздник своими руками',
    category: 'Видео с рекомендациями',
    cover: '/images/post-1.webp',
    excerpt: 'Пример статьи-заглушки: как устроить себе маленький праздник без повода.',
    date: '2026-12-01',
    body: ['Это локальный пример статьи. Настоящие статьи приезжают из Storyblok на этапе сборки.', 'Когда будет подключён Storyblok, этот текст заменится контентом из CMS.'],
  },
  {
    slug: 'kak-navesti-poryadok-v-golove',
    title: 'Как навести порядок в голове',
    category: 'Пошаговая инструкция',
    cover: '/images/post-2.webp',
    excerpt: 'Пример статьи-заглушки: пошаговая инструкция.',
    date: '2026-11-20',
    body: ['Это локальный пример статьи.', 'Шаг 1. Выпишите всё, что крутится в голове. Шаг 2. Разделите на «могу изменить» и «не могу».'],
  },
];
