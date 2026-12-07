import type { MDXContent } from 'mdx/types';
import type { Metadata } from 'next';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import { getPage, getPages, pageMetadata } from '@/lib/content';

type Props = { params: Promise<{ chapter: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPages('guide').map((page) => ({ chapter: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { chapter } = await params;
  return pageMetadata(getPage('guide', chapter));
}

export default async function GuideChapterPage({ params }: Props) {
  const { chapter } = await params;
  const page = getPage('guide', chapter);
  // Only this kind's MDX is in this route's bundle, so other pages' client components never ship here.
  const Body: MDXContent = (await import(`@/content/guide/${chapter}.mdx`)).default;
  return (
    <ArticleLayout meta={page.meta} path={page.path}>
      <Body />
    </ArticleLayout>
  );
}
