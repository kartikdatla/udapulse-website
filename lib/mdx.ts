import type { MDXContent } from 'mdx/types';
import type { PageKind } from '@/lib/content';

// The compiled body of content/<kind>/<slug>.mdx (the frontmatter is read separately by lib/content.ts).
export async function loadBody(kind: PageKind, slug: string): Promise<MDXContent> {
  const mod = await import(`../content/${kind}/${slug}.mdx`);
  return mod.default as MDXContent;
}
