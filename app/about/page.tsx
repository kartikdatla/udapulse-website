import type { Metadata } from 'next';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import { getPage, pageMetadata } from '@/lib/content';
import { personLd } from '@/lib/jsonld';
import { loadBody } from '@/lib/mdx';
import { CONTACT_EMAIL, SITE } from '@/lib/site';

const page = () => getPage('core', 'about');

export function generateMetadata(): Metadata {
  return pageMetadata(page());
}

export default async function AboutPage() {
  const { meta, path } = page();
  const Body = await loadBody('core', 'about');
  const person = { '@context': 'https://schema.org', ...personLd(), email: `mailto:${CONTACT_EMAIL}` };
  const app = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE.name,
    url: SITE.url,
    operatingSystem: SITE.playStoreUrl ? 'iOS, Android' : 'iOS',
    applicationCategory: 'BusinessApplication',
    author: personLd(),
  };
  return (
    <ArticleLayout meta={meta} path={path} extraJsonLd={[person, app]}>
      <Body />
    </ArticleLayout>
  );
}
