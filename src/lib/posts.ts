// Loads blog posts at build time.
// Storyblok is used through its REST API (no SDK). Only published, non-hidden posts are built.
// Without STORYBLOK_ACCESS_TOKEN (or if the request fails) the local samples from src/content/blog.ts
// are used, so the build never breaks. Unpublished posts are viewed on /blog/preview instead.
import { localPosts } from '../content/blog';
import { finalizePost, storyToPost, type Post } from './post-model';

export type { Post } from './post-model';

const token = import.meta.env.STORYBLOK_ACCESS_TOKEN as string | undefined;
const version = (import.meta.env.STORYBLOK_VERSION as string | undefined) || 'published';

const byDateDesc = (a: Post, b: Post) => (b.date ?? '').localeCompare(a.date ?? '');
const visible = (posts: Post[]) => posts.filter((p) => !p.hidden).sort(byDateDesc);

let cache: Post[] | undefined;

export async function getPosts(): Promise<Post[]> {
  if (cache) return cache;
  const local = () => visible(localPosts.map(finalizePost));
  if (!token) {
    console.warn('[posts] STORYBLOK_ACCESS_TOKEN is not set, using local sample posts');
    return (cache = local());
  }
  try {
    // Content type "post" inside the "blog" folder; see README for the model.
    const url = `https://api.storyblok.com/v2/cdn/stories?starts_with=blog/&content_type=post&version=${version}&token=${token}&per_page=100`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Storyblok ${res.status}`);
    const { stories } = (await res.json()) as { stories: any[] };
    return (cache = visible(stories.map(storyToPost)));
  } catch (e) {
    console.warn('[posts] Storyblok is unavailable, using local sample posts:', (e as Error).message);
    return (cache = local());
  }
}

/** "Read also": posts sharing the most tags first, topped up with the newest posts; never the post itself. */
export async function getRelatedPosts(post: Post, limit = 2): Promise<Post[]> {
  const labels = new Set(post.tags.map((t) => t.label));
  const score = (p: Post) => p.tags.filter((t) => labels.has(t.label)).length;
  const others = (await getPosts()).filter((p) => p.id !== post.id);
  return others
    .map((p, i) => ({ p, i, s: score(p) }))
    .sort((a, b) => b.s - a.s || a.i - b.i) // others is already newest-first
    .slice(0, limit)
    .map((x) => x.p);
}
