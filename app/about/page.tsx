import type { Metadata } from 'next';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import Body from '@/content/core/about.mdx';
import { getPage, pageMetadata } from '@/lib/content';
import { personLd } from '@/lib/jsonld';
import { CONTACT_EMAIL, SITE } from '@/lib/site';

const page = () => getPage('core', 'about');

export function generateMetadata(): Metadata {
  return pageMetadata(page());
}

export default function AboutPage() {
  const { meta, path } = page();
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
