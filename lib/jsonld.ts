import { SECTIONS, type PageMeta } from '@/lib/content';
import { SITE } from '@/lib/site';

const CONTEXT = 'https://schema.org';

export function personLd() {
  return {
    '@type': 'Person',
    name: SITE.author.name,
    jobTitle: SITE.author.role,
    url: `${SITE.url}${SITE.author.url}`,
  };
}

export function breadcrumbLd(trail: { name: string; path: string }[]) {
  return {
    '@context': CONTEXT,
    '@type': 'BreadcrumbList',
    itemListElement: trail.map((crumb, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: crumb.name,
      item: `${SITE.url}${crumb.path}`,
    })),
  };
}

export function faqLd(faq: { q: string; a: string }[]) {
  return {
    '@context': CONTEXT,
    '@type': 'FAQPage',
    mainEntity: faq.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  };
}

// BreadcrumbList always; FAQPage when there are FAQs; Article for answers; HowTo when steps are given.
export function jsonLdFor(meta: PageMeta, path: string): object[] {
  const url = `${SITE.url}${path}`;
  const section = SECTIONS[meta.kind];
  const trail = [{ name: 'Home', path: '/' }];
  if (section && section.path !== path) trail.push(section);
  trail.push({ name: meta.h1, path });

  const objects: object[] = [breadcrumbLd(trail)];
  if (meta.faq.length) objects.push(faqLd(meta.faq));
  if (meta.kind === 'answer') {
    objects.push({
      '@context': CONTEXT,
      '@type': 'Article',
      headline: meta.h1,
      description: meta.description,
      author: personLd(),
      dateModified: meta.lastChecked,
      mainEntityOfPage: url,
      inLanguage: 'en-GB',
    });
  }
  if (meta.howTo) {
    objects.push({
      '@context': CONTEXT,
      '@type': 'HowTo',
      name: meta.howTo.name,
      step: meta.howTo.steps.map((text, index) => ({ '@type': 'HowToStep', position: index + 1, text })),
    });
  }
  return objects;
}

// Safe to put inside <script>: no "</script>" can close it early.
export function jsonLdString(object: object): string {
  return JSON.stringify(object).replace(/</g, '\\u003c');
}
