import type { Metadata } from 'next';
import { GUIDE_ORDER } from '@/components/guide/chapters';
import { GuideSearch } from '@/components/guide/GuideSearch';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import Body from '@/content/core/guide.mdx';
import { getPage, pageMetadata } from '@/lib/content';

// /guide/ keeps its pre-redesign URL and is now the index of the guide's chapters, with a search box.
const page = () => getPage('core', 'guide');

export function generateMetadata(): Metadata {
  return pageMetadata(page());
}

export default function GuideIndexPage() {
  const { meta, path } = page();
  const chapters = GUIDE_ORDER.map((slug) => {
    const chapter = getPage('guide', slug);
    return { slug, href: chapter.path, title: chapter.meta.h1, summary: chapter.meta.description };
  });
  return (
    <ArticleLayout meta={meta} path={path}>
      <GuideSearch chapters={chapters} />
      <Body />
    </ArticleLayout>
  );
}
