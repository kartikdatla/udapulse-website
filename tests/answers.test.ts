import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getPage, getPages, parseFrontmatter } from '../lib/content';
import { facts, money } from '../lib/facts';

// Slugs other pages link to: keep them.
const REQUIRED = [
  'uda-calculator',
  'what-is-a-uda',
  'uda-bands',
  'how-many-udas-is-a-crown',
  'urgent-care-fee',
  'complex-care-pathways',
  'missing-your-uda-target',
  'how-much-is-a-uda-worth',
  'fp17-deadline',
  'regulation-11',
  'nhs-dental-contract-2026-27',
];

// Primary sources named in the app's research file (docs/research/2026-11-15-figures.md) whose URL is not
// a sourceUrl of a confirmed row: the SFE (Amendment) (No. 3) Directions 2026, for the urgent payment and
// the pathway fees.
const EXTRA_SOURCES = [
  'https://assets.publishing.service.gov.uk/media/6a33b5f66422bec01b117749/the-primary-dental-services-statement-of-financial-entitlements-amendment-3-directions-2026.pdf',
];

const researchUrls = new Set<string>([
  ...facts.research.flatMap((r) => [r.sourceUrl ?? '', ...(r.source.match(/https?:\/\/[^\s;,)]+/g) ?? [])]),
  ...EXTRA_SOURCES,
]);

const answers = getPages('answer').map((page) => {
  const source = readFileSync(join(process.cwd(), 'content', 'answer', `${page.slug}.mdx`), 'utf8');
  const { body } = parseFrontmatter(source);
  return { ...page, body, frontmatter: source.slice(0, source.length - body.length) };
});

const { contract } = facts;
const contractMoney = [contract.urgentTotal, contract.urgentFixed, contract.urgentActivity, ...contract.pathways.map((p) => p.fee)].map(
  money,
);

const withoutExamples = (body: string) => body.replace(/<Example>[\s\S]*?<\/Example>/g, '');

describe('UDA answers', () => {
  it('include every page other pages link to, at the agreed URLs', () => {
    const slugs = answers.map((a) => a.slug);
    for (const slug of REQUIRED) expect(slugs, slug).toContain(slug);
    expect(getPage('answer', 'uda-calculator').path).toBe('/uda/calculator/');
    expect(getPage('answer', 'nhs-dental-contract-2026-27').path).toBe('/nhs-contract-guide/');
  });

  it.each(answers)('$slug says it is about England, and how the other nations differ', ({ body, meta }) => {
    // The calculator says it above the form, and in its FAQ.
    const text = `${body} ${meta.faq.map((f) => f.a).join(' ')}`;
    expect(text).toMatch(/Wales used UDAs until 31 March 2026/);
    expect(text).toMatch(/Scotland and Northern Ireland never/);
  });

  it.each(answers)('$slug cites only sources from the research file', ({ body }) => {
    const links = [...body.matchAll(/\]\((https?:\/\/[^)\s]+)\)/g)].map((m) => m[1]);
    for (const url of links) expect(researchUrls, url).toContain(url);
  });

  it.each(answers)('$slug types no £ figure outside a worked example', ({ body, meta, frontmatter }) => {
    // £10,000 is the unit of the urgent care rule ("11 per £10,000"), not a figure.
    const typed = withoutExamples(body).replace(/£10,000/g, '').match(/£\s?\d[\d,.]*/g) ?? [];
    expect(typed).toEqual([]);
    // Frontmatter has its fact tokens filled in here, so each £ figure left must be a contract fact.
    const front = [meta.title, meta.description, meta.answer, ...meta.faq.flatMap((f) => [f.q, f.a])].join(' ');
    for (const figure of front.replace(/£10,000/g, '').match(/£\s?\d[\d,]*(\.\d\d)?/g) ?? []) {
      expect(contractMoney, figure).toContain(figure);
    }
    // ...and none is typed into the frontmatter itself: they come from {{tokens}}.
    expect(frontmatter.replace(/£10,000/g, '').match(/£\s?\d/g) ?? []).toEqual([]);
  });

  it.each(answers)('$slug types no UDA value outside a worked example', ({ body }) => {
    // "100 UDAs or more" is the size of contract the urgent care rule applies to, not a UDA value.
    const typed = withoutExamples(body)
      .replace(/100 UDAs or more/g, '')
      .match(/\b\d+(\.\d+)?\s+UDAs?\b/g);
    expect(typed ?? []).toEqual([]);
  });

  it('gives no national value for a UDA', () => {
    const page = answers.find((a) => a.slug === 'how-much-is-a-uda-worth')!;
    expect(page.meta.answer).toMatch(/no national figure/);
    expect(page.meta.answer).toMatch(/dividing the contract value by the contract's UDA target/);
    expect(withoutExamples(page.body)).not.toMatch(/£\s?\d/);
  });

  it('never states the unsupported legacy claims', () => {
    const all = answers.map((a) => `${a.body} ${JSON.stringify(a.meta)}`).join('\n');
    expect(all).not.toMatch(/bridge repair[^.]*1\.2/i);
    expect(all).not.toMatch(/converted (back )?(in)?to UDAs at (the )?year.end/i);
    expect(all).not.toMatch(/year-end reconciliation, the cash/i);
    expect(all).not.toMatch(/anterior (root canal|endo)[^.|]*2a/i);
    expect(all).not.toMatch(/8\.2% of contract value/i);
    expect(all).not.toMatch(/£27\.90|£76\.60|£332\.10|£3,400|£213/);
  });
});

describe('tables', () => {
  // The MDX setup has no GFM, so a markdown pipe table would show as raw "|" text: use <Table>.
  it.each(['answer', 'guide', 'core'] as const)('content/%s has no markdown pipe tables', (kind) => {
    for (const page of getPages(kind)) {
      const source = readFileSync(join(process.cwd(), 'content', kind, `${page.slug}.mdx`), 'utf8');
      expect(source, page.slug).not.toMatch(/^\|.*\|\s*$/m);
    }
  });
});
