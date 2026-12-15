// Article markup as one HTML string, used by both the static page (/blog/[slug]) and the browser-rendered
// preview (/blog/preview), so the two can never drift apart. Styles: src/styles/blog.css.
import { blogPage } from '../content/blog';
import { escapeHtml, renderRichtext } from './richtext';
import { metaLine, type Post } from './post-model';
import type { Tag } from './tags';

export const tagBadgeHtml = (tag: Tag) =>
  `<span class="tag-badge tag-badge--${tag.color} text-desktop-label">${escapeHtml(tag.label)}</span>`;

export function articleHtml(post: Post): string {
  const tags = post.tags.length
    ? `<ul class="article-tags" aria-label="${escapeHtml(blogPage.tagsLabel)}">${post.tags.map((t) => `<li>${tagBadgeHtml(t)}</li>`).join('')}</ul>`
    : '';
  const cover = post.cover ? `<img class="article-cover" src="${escapeHtml(post.cover)}" alt="${escapeHtml(post.coverAlt)}" />` : '';
  return `<header class="article-header">
<a class="article-back t-label" href="/blog">${escapeHtml(blogPage.backLink)}</a>
<h1 class="article-title t-h2">${escapeHtml(post.title)}</h1>${tags}
<p class="article-meta t-small">${escapeHtml(metaLine(post))}</p>
</header>${cover}
<div class="prose">${renderRichtext(post.body)}</div>`;
}
