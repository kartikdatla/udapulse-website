import type { MetadataRoute } from 'next';
import { getAllPages } from '@/lib/content';
import { SITE } from '@/lib/site';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE.url}/` },
    { url: `${SITE.url}/features/` },
    ...getAllPages().map((page) => ({ url: `${SITE.url}${page.path}`, lastModified: page.meta.lastChecked })),
    // The legal pages are not content pages (no answer or FAQ), but were in the sitemap before.
    { url: `${SITE.url}/privacy-policy/` },
    { url: `${SITE.url}/terms/` },
    { url: `${SITE.url}/ai/` },
  ];
}
