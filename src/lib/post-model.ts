// Post data model shared by the build (src/lib/posts.ts) and the browser (/blog/preview).
// Environment-free: no import.meta.env, no Node APIs.
import { blogPage } from '../content/blog';
import { plainText, type RichNode } from './richtext';
import { resolveTags, type Tag, type TagInput } from './tags';

export interface Post {
  id: string;
  slug: string;
  title: string;
  tags: Tag[]; // resolved: at most MAX_TAGS, every tag has a color
  cover: string; // vertical image for the post card; also the banner fallback
  coverAlt: string;
  coverFocus?: string; // Storyblok focal point, used when the banner is cropped from the cover
  banner?: string; // optional wide image on top of the article and for Open Graph
  bannerAlt?: string;
  bannerFocus?: string;
  excerpt?: string;
  date?: string; // ISO
  readingTime: number; // minutes
  hidden: boolean; // hidden posts are not built; they are only visible in the preview
  body: RichNode | null;
}

/** A post as written in src/content/blog.ts: raw tags, optional reading time. */
export type RawPost = Omit<Post, 'tags' | 'readingTime' | 'hidden' | 'coverAlt'> &
  Partial<Pick<Post, 'readingTime' | 'hidden' | 'coverAlt'>> & { tags: TagInput[] };

export const WORDS_PER_MINUTE = 180;
export const readingMinutes = (body: RichNode | null) =>
  Math.max(1, Math.ceil(plainText(body).split(/\s+/).filter(Boolean).length / WORDS_PER_MINUTE));

export const finalizePost = (raw: RawPost): Post => ({
  ...raw,
  tags: resolveTags(raw.tags),
  coverAlt: raw.coverAlt ?? '',
  hidden: raw.hidden ?? false,
  readingTime: raw.readingTime ?? readingMinutes(raw.body),
});

/** Maps a Storyblok story of content type "post" to a Post. */
export function storyToPost(story: any): Post {
  const c = story.content ?? {};
  return finalizePost({
    id: String(story.id),
    slug: story.slug,
    title: c.title || story.name,
    tags: ((c.tags ?? []) as { label?: string; color?: string }[]).filter((t) => t.label).map((t) => ({ label: t.label!, color: t.color as any })),
    cover: c.cover?.filename ?? '',
    coverAlt: c.cover?.alt ?? '',
    coverFocus: c.cover?.focus || undefined,
    banner: c.banner?.filename || undefined,
    bannerAlt: c.banner?.alt || undefined,
    bannerFocus: c.banner?.focus || undefined,
    excerpt: c.excerpt || undefined,
    date: story.first_published_at ?? story.created_at,
    readingTime: Number(c.reading_time) > 0 ? Number(c.reading_time) : undefined,
    hidden: Boolean(c.hidden),
    body: c.body ?? null,
  });
}

// "15 декабря 2026" (Intl appends a trailing year marker like " г.", which the design does not have)
export const formatDate = (iso: string) =>
  new Intl.DateTimeFormat(blogPage.dateLocale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
    .format(new Date(iso))
    .replace(/\s?г\.$/, '');

/** "15 декабря 2026 · 5 мин чтения" */
export const metaLine = (post: Pick<Post, 'date' | 'readingTime'>) =>
  [post.date && formatDate(post.date), blogPage.readingTime(post.readingTime)].filter(Boolean).join(' · ');
