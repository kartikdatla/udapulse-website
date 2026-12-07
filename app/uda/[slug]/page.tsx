import type { Metadata } from 'next';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import { getPage, getPages, pageMetadata } from '@/lib/content';
import { loadBody } from '@/lib/mdx';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

// Answers served at /uda/<slug>/. The pillar contract guide (/nhs-contract-guide/) and the calculator
// (/uda/calculator/) have their own routes.
export function generateStaticParams() {
  return getPages('answer')
    .filter((page) => page.path === `/uda/${page.slug}/`)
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
