import type { Metadata } from 'next';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import { getPage, pageMetadata } from '@/lib/content';
import { facts } from '@/lib/facts';
import { loadBody } from '@/lib/mdx';
import { SITE, SITE_DESCRIPTION } from '@/lib/site';

const page = () => getPage('core', 'download');

export function generateMetadata(): Metadata {
  return pageMetadata(page());
}

export default async function DownloadPage() {
  const { meta, path } = page();
  const Body = await loadBody('core', 'download');
  const app = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE.name,
    applicationCategory: 'BusinessApplication',
    operatingSystem: SITE.playStoreUrl ? 'iOS, Android' : 'iOS',
    softwareVersion: facts.app.version,
    description: SITE_DESCRIPTION,
    url: `${SITE.url}${path}`,
    downloadUrl: [SITE.appStoreUrl, ...(SITE.playStoreUrl ? [SITE.playStoreUrl] : [])],
    author: {
      '@type': 'Person',
      name: SITE.author.name,
      jobTitle: SITE.author.role,
      url: `${SITE.url}${SITE.author.url}`,
    },
  };
  return (
    <ArticleLayout meta={meta} path={path} extraJsonLd={[app]}>
      <Body />
    </ArticleLayout>
  );
}
