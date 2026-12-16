// Image helpers for Storyblok assets. Environment-free: used by the build and the browser preview.
// Storyblok image service: https://www.storyblok.com/docs/api/image-service
// Non-Storyblok URLs (local sample images) are returned unchanged; CSS object-fit does the crop then.
import type { Post } from './post-model';

const STORYBLOK_ASSET = /^https:\/\/a\.storyblok\.com\/f\//;
const FOCUS = /^\d+x\d+:\d+x\d+$/; // Storyblok asset "focus" field, e.g. "512x300:513x301"

/** Crops a Storyblok image to exactly width x height around its focal point (center if none is set). */
export function cropImage(src: string, width: number, height: number, focus?: string): string {
  if (!STORYBLOK_ASSET.test(src)) return src;
  const focal = focus && FOCUS.test(focus) ? `/filters:focal(${focus})` : '';
  return `${src}/m/${width}x${height}${focal}`;
}

/** The article banner source: the optional banner image, otherwise the cover (cropped around its focal point). */
const bannerSource = (post: Post) =>
  post.banner
    ? { src: post.banner, focus: post.bannerFocus, alt: post.bannerAlt || post.coverAlt }
    : { src: post.cover, focus: post.coverFocus, alt: post.coverAlt };

// Sizes are 2x of the CSS box (.article-cover in src/styles/blog.css): desktop 720x300 (12:5), mobile 390x220 (~16:9).
export function bannerImage(post: Post) {
  const { src, focus, alt } = bannerSource(post);
  if (!src) return null;
  return { desktop: cropImage(src, 1440, 600, focus), mobile: cropImage(src, 780, 440, focus), alt };
}

/** Open Graph image (1200x630). */
export function ogImage(post: Post): string | undefined {
  const { src, focus } = bannerSource(post);
  return src ? cropImage(src, 1200, 630, focus) : undefined;
}
