import type { Metadata } from 'next';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import { getPage, getPages, pageMetadata } from '@/lib/content';
import { loadBody } from '@/lib/mdx';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

// Answers served under /uda/ (the pillar contract guide keeps its own URL).
export function generateStaticParams() {
  return getPages('answer')
    .filter((page) => page.path.startsWith('/uda/'))
    .map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata(getPage('answer', slug));
}

export default async function AnswerPage({ params }: Props) {
  const { slug } = await params;
  const page = getPage('answer', slug);
  const Body = await loadBody('answer', slug);
  return (
    <ArticleLayout meta={page.meta} path={page.path}>
      <Body />
    </ArticleLayout>
  );
}
