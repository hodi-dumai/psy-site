// Renders Storyblok richtext (JSON) to an HTML string. Pure and environment-free: the same code runs
// at build time (published posts) and in the browser (the /blog/preview page).
// Everything coming from the CMS is escaped; link/image URLs are restricted to safe schemes.
import { blogPage } from '../content/blog';

export interface RichMark { type: string; attrs?: Record<string, any> }
export interface RichNode { type: string; text?: string; attrs?: Record<string, any>; marks?: RichMark[]; content?: RichNode[] }

export const escapeHtml = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const safeUrl = (url = '') => (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(url.trim()) ? url.trim() : '#');

/** Extracts the video id from the usual YouTube link shapes (watch, youtu.be, embed, shorts, live). */
export function youtubeId(url = ''): string | null {
  try {
    const u = new URL(url.trim());
    const host = u.hostname.replace(/^(www|m)\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = u.pathname.slice(1).split('/')[0];
    else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      const m = u.pathname.match(/^\/(?:embed|shorts|live|v)\/([^/]+)/);
      id = m ? m[1] : u.searchParams.get('v');
    }
    return id && /^[\w-]{6,20}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

function renderBlock(block: Record<string, any>): string {
  if (block.component !== 'youtube') return '';
  const id = youtubeId(block.url);
  const caption = block.caption ? `<figcaption class="t-caption">${escapeHtml(block.caption)}</figcaption>` : '';
  if (!id) return `<p><a href="${escapeHtml(safeUrl(block.url))}">${escapeHtml(block.url ?? '')}</a></p>`;
  const title = escapeHtml(block.caption || blogPage.videoTitle);
  return `<figure class="prose-video"><div class="prose-video__frame"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${title}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe></div>${caption}</figure>`;
}

function renderMarks(html: string, marks: RichMark[] = []): string {
  return marks.reduce((out, m) => {
    switch (m.type) {
      case 'bold': return `<strong>${out}</strong>`;
      case 'italic': return `<em>${out}</em>`;
      case 'underline': return `<u>${out}</u>`;
      case 'strike': return `<s>${out}</s>`;
      case 'code': return `<code>${out}</code>`;
      case 'link': {
        const raw = m.attrs?.href ?? '';
        const href = m.attrs?.linktype === 'email' ? `mailto:${raw}` : raw;
        const external = /^https?:\/\//i.test(href);
        return `<a href="${escapeHtml(safeUrl(href))}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${out}</a>`;
      }
      default: return out;
    }
  }, html);
}

function renderNode(node: RichNode): string {
  const children = () => (node.content ?? []).map(renderNode).join('');
  switch (node.type) {
    case 'doc': return children();
    case 'paragraph': return `<p>${children()}</p>`;
    case 'heading': return `<h${Math.min(Math.max(node.attrs?.level ?? 2, 2), 4)}>${children()}</h${Math.min(Math.max(node.attrs?.level ?? 2, 2), 4)}>`;
    case 'bullet_list': return `<ul>${children()}</ul>`;
    case 'ordered_list': return `<ol>${children()}</ol>`;
    case 'list_item': return `<li>${children()}</li>`;
    case 'blockquote': return `<blockquote>${children()}</blockquote>`;
    case 'code_block': return `<pre><code>${children()}</code></pre>`;
    case 'horizontal_rule': return '<hr />';
    case 'hard_break': return '<br />';
    case 'text': return renderMarks(escapeHtml(node.text ?? ''), node.marks);
    case 'image': {
      const a = node.attrs ?? {};
      const caption = a.title ? `<figcaption class="t-caption">${escapeHtml(a.title)}</figcaption>` : '';
      return `<figure class="prose-image"><img src="${escapeHtml(safeUrl(a.src))}" alt="${escapeHtml(a.alt ?? '')}" loading="lazy" />${caption}</figure>`;
    }
    case 'blok': return ((node.attrs?.body ?? []) as Record<string, any>[]).map(renderBlock).join('');
    default: return children();
  }
}

export const renderRichtext = (doc?: RichNode | null): string => (doc ? renderNode(doc) : '');

export function plainText(node?: RichNode | null): string {
  if (!node) return '';
  if (node.type === 'text') return node.text ?? '';
  const inner = (node.content ?? []).map(plainText).join(node.type === 'doc' || node.type.endsWith('list') ? ' ' : '');
  return node.type === 'paragraph' || node.type === 'heading' || node.type === 'list_item' ? inner + ' ' : inner;
}
