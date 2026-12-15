// Post tags: at most MAX_TAGS per post, rendered as badges. A tag color is either set explicitly in
// the blog data (must be one of TAG_COLORS) or picked by the tag position from the approved palette.
// The palette only combines existing Figma tokens (see src/components/TagBadge.astro).
export const MAX_TAGS = 5;
export const TAG_COLORS = ['dark', 'accent', 'brown', 'soft', 'outline'] as const;
export type TagColor = (typeof TAG_COLORS)[number];

/** Raw tag as it appears in blog data: a plain label, or a label with an explicit color. */
export type TagInput = string | { label: string; color?: TagColor };
export interface Tag { label: string; color: TagColor }

export const isTagColor = (value: unknown): value is TagColor => TAG_COLORS.includes(value as TagColor);

export function resolveTags(tags: TagInput[] = []): Tag[] {
  if (tags.length > MAX_TAGS) console.warn(`[tags] ${tags.length} tags given, only the first ${MAX_TAGS} are used`);
  return tags.slice(0, MAX_TAGS).map((tag, i) => {
    const { label, color } = typeof tag === 'string' ? { label: tag, color: undefined } : tag;
    return { label, color: color && isTagColor(color) ? color : TAG_COLORS[i % TAG_COLORS.length] };
  });
}
