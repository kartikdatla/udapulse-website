import type { Metadata } from 'next';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import { getPage, pageMetadata } from '@/lib/content';
import { loadBody } from '@/lib/mdx';

// The long NHS dental contract guide keeps its pre-redesign URL.
const page = () => getPage('answer', 'nhs-dental-contract-2026-27');

export function generateMetadata(): Metadata {
  return pageMetadata(page());
}

export default async function NhsContractGuidePage() {
  const { meta, path } = page();
  const Body = await loadBody('answer', 'nhs-dental-contract-2026-27');
  return (
    <ArticleLayout meta={meta} path={path}>
      <Body />
    </ArticleLayout>
  );
}
