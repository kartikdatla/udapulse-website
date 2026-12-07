import type { Metadata } from 'next';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import Body from '@/content/answer/nhs-dental-contract-2026-27.mdx';
import { getPage, pageMetadata } from '@/lib/content';

// The long NHS dental contract guide keeps its pre-redesign URL.
const page = () => getPage('answer', 'nhs-dental-contract-2026-27');

export function generateMetadata(): Metadata {
  return pageMetadata(page());
}

export default function NhsContractGuidePage() {
  const { meta, path } = page();
  return (
    <ArticleLayout meta={meta} path={path}>
      <Body />
    </ArticleLayout>
  );
}
