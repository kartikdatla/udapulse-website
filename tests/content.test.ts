import { readdirSync, readFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { describe, expect, it } from 'vitest';
import { countSentences, getPage, PAGE_KINDS, parseFrontmatter, resolveRef, validateMeta, type PageKind } from '../lib/content';
import { fact } from '../lib/facts';
import { findBanned } from '../scripts/banned-words.mjs';

const CONTENT = join(process.cwd(), 'content');

function mdxFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return mdxFiles(path);
    return entry.name.endsWith('.mdx') ? [path] : [];
  });
}

const files = mdxFiles(CONTENT).map((file) => {
  const [kind, name] = relative(CONTENT, file).split('/');
  return { file, kind: kind as PageKind, slug: name.replace(/\.mdx$/, ''), source: readFileSync(file, 'utf8') };
});

describe('content files', () => {
  it('exist, each in a known kind folder', () => {
    expect(files.length).toBeGreaterThan(0);
    for (const f of files) expect(PAGE_KINDS, f.file).toContain(f.kind);
  });

  it.each(files)('$kind/$slug has every PageMeta field', ({ source, kind }) => {
    expect(validateMeta(parseFrontmatter(source).data, kind)).toEqual([]);
  });

  it.each(files)('$kind/$slug gives its answer in two sentences at most', ({ kind, slug }) => {
    expect(countSentences(getPage(kind, slug).meta.answer)).toBeLessThanOrEqual(2);
  });

  it.each(files)('$kind/$slug links only to pages that exist', ({ kind, slug }) => {
    for (const ref of getPage(kind, slug).meta.related) expect(resolveRef(ref), ref).not.toBeNull();
  });

  it.each(files)('$kind/$slug has no H1 in its body (the layout gives the only one)', ({ source }) => {
    expect(parseFrontmatter(source).body).not.toMatch(/^#\s/m);
  });

  it.each(files)('$kind/$slug has no banned words', ({ source, kind, slug }) => {
    expect(findBanned(source, getPage(kind, slug).path)).toEqual([]);
  });

  it('gives every page its own title and description', () => {
    const pages = files.map(({ kind, slug }) => getPage(kind, slug).meta);
    expect(new Set(pages.map((m) => m.title)).size).toBe(pages.length);
    expect(new Set(pages.map((m) => m.description)).size).toBe(pages.length);
  });
});

describe('fact tokens in frontmatter', () => {
  it('fill in figures from app-facts', () => {
    const page = getPage('answer', 'what-is-a-uda');
    expect(page.meta.answer).not.toContain('{{');
    expect(page.meta.answer).toContain(fact('contract.bandUdas.3'));
  });

  it('format money, dates and numbers', () => {
    expect(fact('contract.urgentTotal')).toBe('£77.49');
    expect(fact('contract.pathways.pathway_caries.fee')).toBe('£293.40');
    expect(fact('contract.urgentRuleStart')).toBe('1 April 2026');
    expect(fact('contract.udas2026.fluoride_varnish')).toBe('0.5');
    expect(fact('pace.tolerancePct')).toBe('96');
    expect(() => fact('contract.nothingHere')).toThrow();
  });
});

describe('banned words', () => {
  it('catches the banned claims', () => {
    for (const text of [
      'HMRC-compliant invoices',
      'GDPR compliant',
      'on-device voice',
      'works offline',
      'the only UDA app',
      'a specialist in endodontics',
      'the best tracker',
      'yearly plan',
      'lifetime access',
      'iCloud backup built in',
      'Google Drive backup',
      'read our testimonials',
      'App Store ratings',
      'award-winning',
      '£4.99 a month',
      '10,000 users',
      'great \u{1F600}',
    ]) {
      expect(findBanned(text, '/'), text).not.toEqual([]);
    }
  });

  it('allows the privacy and terms wording, and ordinary text', () => {
    expect(findBanned('If you have turned on iCloud Backup or Google device backup', '/privacy-policy/')).toEqual([]);
    expect(findBanned('vouchers that grant temporary or lifetime access', '/terms/')).toEqual([]);
    expect(findBanned('© 2026 Dr Kartik Datla. Band 2c is 7 UDAs.', '/')).toEqual([]);
  });
});
