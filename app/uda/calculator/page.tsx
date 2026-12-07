import type { Metadata } from 'next';
import { Calculator } from '@/components/calc/Calculator';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import Body from '@/content/answer/uda-calculator.mdx';
import { getPage, pageMetadata } from '@/lib/content';

// The UDA calculator answer page, served at /uda/calculator/ (/uda/uda-calculator/ redirects here).
// The calculator is placed here rather than in the MDX, so other content pages do not load its script.
const page = () => getPage('answer', 'uda-calculator');

export function generateMetadata(): Metadata {
  return pageMetadata(page());
}

export default function CalculatorPage() {
  const { meta, path } = page();
  return (
    <ArticleLayout meta={meta} path={path}>
      <Calculator />
      <Body />
    </ArticleLayout>
  );
}
