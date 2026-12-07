import { describe, expect, it } from 'vitest';
import type { PageMeta } from '../lib/content';
import { jsonLdFor } from '../lib/jsonld';
import { SITE } from '../lib/site';

const meta: PageMeta = {
  kind: 'answer',
  title: 'What is a UDA?',
  description: 'How the NHS in England counts dental treatment.',
  h1: 'What is a UDA?',
  answer: 'A UDA is a unit of dental activity. Each band earns a set number.',
  lastChecked: '2026-12-07',
  faq: [
    { q: 'How many UDAs is Band 1?', a: 'Band 1 is 1 UDA.' },
    { q: 'Does Scotland use UDAs?', a: 'No. Scotland never used UDAs.' },
  ],
  related: [],
};

type Ld = Record<string, unknown> & { '@type': string };
const byType = (objects: object[], type: string): unknown => (objects as Ld[]).find((o) => o['@type'] === type);

describe('jsonLdFor', () => {
  const objects = jsonLdFor(meta, '/uda/what-is-a-uda/');

  it('gives a FAQPage that matches the visible FAQ exactly', () => {
    const faq = byType(objects, 'FAQPage') as { mainEntity: { name: string; acceptedAnswer: { text: string } }[] };
    expect(faq).toBeDefined();
    expect(faq.mainEntity.map((q) => ({ q: q.name, a: q.acceptedAnswer.text }))).toEqual(meta.faq);
  });

  it('gives an Article with the author and last-checked date', () => {
    const article = byType(objects, 'Article') as { author: { name: string }; dateModified: string; headline: string };
    expect(article.author.name).toBe('Dr Kartik Datla');
    expect(article.dateModified).toBe(meta.lastChecked);
    expect(article.headline).toBe(meta.h1);
  });

  it('gives a BreadcrumbList ending at the page', () => {
    const crumbs = byType(objects, 'BreadcrumbList') as { itemListElement: { position: number; item: string; name: string }[] };
    const items = crumbs.itemListElement;
    expect(items[0].item).toBe(`${SITE.url}/`);
    expect(items[items.length - 1].item).toBe(`${SITE.url}/uda/what-is-a-uda/`);
    expect(items[items.length - 1].name).toBe(meta.h1);
    expect(items.map((i) => i.position)).toEqual(items.map((_, index) => index + 1));
  });

  it('gives plain JSON with a context on every object', () => {
    for (const o of objects) {
      expect(JSON.parse(JSON.stringify(o))).toEqual(o);
      expect((o as Ld)['@context']).toBe('https://schema.org');
    }
  });

  it('leaves out FAQPage without FAQs and Article for other kinds, and adds HowTo when given', () => {
    const guide = jsonLdFor(
      { ...meta, kind: 'guide', faq: [], howTo: { name: 'Log a band', steps: ['Open Home.', 'Tap the band.'] } },
      '/guide/logging/',
    );
    expect(byType(guide, 'FAQPage')).toBeUndefined();
    expect(byType(guide, 'Article')).toBeUndefined();
    expect(byType(guide, 'BreadcrumbList')).toBeDefined();
    const howTo = byType(guide, 'HowTo') as { name: string; step: { text: string; position: number }[] };
    expect(howTo.name).toBe('Log a band');
    expect(howTo.step.map((s) => s.text)).toEqual(['Open Home.', 'Tap the band.']);
  });
});
