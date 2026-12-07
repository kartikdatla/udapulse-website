import type { MetadataRoute } from 'next';
import { getAllPages } from '@/lib/content';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/` },
    ...getAllPages().map((page) => ({ url: `${SITE.url}${page.path}`, lastModified: page.meta.lastChecked })),
    { url: `${SITE.url}/ai/` },
  ];
}
