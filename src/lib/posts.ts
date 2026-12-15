// Loads blog posts at build time.
// Storyblok is used through its REST API (no SDK). If STORYBLOK_TOKEN is missing or the request
// fails, the local sample posts from src/content/blog.ts are used, so the build never breaks.
import { localPosts } from '../content/blog';

export interface Post {
  slug: string;
  title: string;
  category: string;
  cover: string;
  excerpt?: string;
  date?: string;
  body: string[]; // paragraphs; Storyblok richtext is converted below
}

const token = import.meta.env.STORYBLOK_TOKEN as string | undefined;
const version = (import.meta.env.STORYBLOK_VERSION as string | undefined) || 'published';

type RichText = { type: string; text?: string; content?: RichText[] };
const richToParagraphs = (doc?: RichText): string[] =>
  (doc?.content ?? []).map((n) => (n.content ?? []).map((c) => c.text ?? '').join('')).filter(Boolean);

let cache: Post[] | undefined;

export async function getPosts(): Promise<Post[]> {
  if (cache) return cache;
  if (!token) {
    console.warn('[posts] STORYBLOK_TOKEN is not set, using local sample posts');
    return (cache = localPosts);
  }
  try {
    // Expected model: content type "post" with fields title, category, cover (asset), excerpt, body (richtext).
    const url = `https://api.storyblok.com/v2/cdn/stories?starts_with=blog/&content_type=post&version=${version}&token=${token}&per_page=100&sort_by=first_published_at:desc`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Storyblok ${res.status}`);
    const { stories } = (await res.json()) as { stories: any[] };
    cache = stories.map((s) => ({
      slug: s.slug,
      title: s.content.title ?? s.name,
      category: s.content.category ?? '',
      cover: s.content.cover?.filename ?? '',
      excerpt: s.content.excerpt,
      date: s.first_published_at,
      body: richToParagraphs(s.content.body),
    }));
    return cache;
  } catch (e) {
    console.warn('[posts] Storyblok is unavailable, using local sample posts:', (e as Error).message);
    return (cache = localPosts);
  }
}
