import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUIDE_ORDER } from '../components/guide/chapters';
import { getPage, getPages } from '../lib/content';
import { facts } from '../lib/facts';
import { htmlText } from '../scripts/html-text.mjs';

// Reads the built site: run after `npm run build`.
const OUT = join(process.cwd(), 'out');
const built = (path: string) => readFileSync(join(OUT, path, 'index.html'), 'utf8');
const squash = (text: string) => text.replace(/\s+/g, ' ').trim();

describe('guide', () => {
  const html = built('guide');
  const text = htmlText(html);

  it('lists every chapter, in order, as links in the static HTML', () => {
    const hrefs = [...html.matchAll(/href="(\/guide\/[^"]+\/)"/g)].map((m) => m[1]);
    const chapters = GUIDE_ORDER.map((slug) => `/guide/${slug}/`);
    expect(hrefs.filter((h) => chapters.includes(h))).toEqual(chapters);
    for (const slug of GUIDE_ORDER) expect(text).toContain(getPage('guide', slug).meta.h1);
  });

  it('builds every chapter with its H1, answer and HowTo where it has steps', () => {
    for (const page of getPages('guide')) {
      const chapter = built(page.path);
      expect(htmlText(chapter)).toContain(page.meta.answer);
      expect(chapter.match(/<h1[\s>]/g)).toHaveLength(1);
      if (page.meta.howTo) expect(chapter).toContain('"@type":"HowTo"');
    }
  });

  it('writes the search index next to the site', () => {
    const index = JSON.parse(readFileSync(join(OUT, 'guide-index.json'), 'utf8'));
    expect(index.map((e: { slug: string }) => e.slug)).toEqual([...GUIDE_ORDER]);
  });
});

describe('UDA answers', () => {
  it('builds every answer at its URL, and the pillar at /nhs-contract-guide/', () => {
    for (const page of getPages('answer')) {
      expect(existsSync(join(OUT, page.path, 'index.html')), page.path).toBe(true);
      expect(htmlText(built(page.path))).toContain(page.meta.answer);
    }
    expect(existsSync(join(OUT, 'nhs-contract-guide', 'index.html'))).toBe(true);
  });

  it('serves the calculator at /uda/calculator/ and redirects the other spelling', () => {
    expect(existsSync(join(OUT, 'uda', 'uda-calculator'))).toBe(false);
    const html = built('uda/calculator');
    expect(html).toContain('Annual UDA target');
    expect(readFileSync(join(OUT, '_redirects'), 'utf8')).toMatch(/^\/uda\/uda-calculator\/?\s+\/uda\/calculator\/\s+301$/m);
  });

  it('lists every answer on /uda/', () => {
    const html = built('uda');
    for (const page of getPages('answer')) expect(html).toContain(`href="${page.path}"`);
  });
});

describe('privacy policy', () => {
  const text = squash(htmlText(built('privacy-policy')));
  const plain = (line: string) => squash(line.replace(/\*\*/g, '').replace(/^• /, ''));

  it('has the same text as the app, with the bold marks taken out', () => {
    expect(text).toContain(`Last updated: ${facts.privacy.lastUpdated}`);
    expect(text).toContain(`Effective date: ${facts.privacy.effectiveDate}`);
    for (const intro of facts.privacy.intro) expect(text).toContain(plain(intro));
    for (const section of facts.privacy.sections) {
      expect(text).toContain(section.heading);
      for (const paragraph of section.paragraphs) {
        for (const line of paragraph.split('\n')) expect(text).toContain(plain(line));
      }
    }
    expect(text).not.toContain('**');
  });
});

describe('terms', () => {
  it('keeps the wording of the page it replaces', () => {
    // From the H1 and subtitle to the last line of the contact section.
    const between = (raw: string) => {
      const text = squash(raw);
      const start = text.indexOf('Terms of Service UDA Pulse - NHS Dental UDA');
      const end = text.indexOf('Developer: Dr. Kartik Datla') + 'Developer: Dr. Kartik Datla'.length;
      return start < 0 ? '' : text.slice(start, end);
    };
    const legacy = between(htmlText(readFileSync(join(process.cwd(), 'legacy', 'terms', 'index.html'), 'utf8')));
    const now = between(htmlText(built('terms')));
    expect(legacy.length).toBeGreaterThan(1000);
    expect(now).toBe(legacy);
  });
});

describe('download and about', () => {
  it('lists Free and Premium from the app, with no price', () => {
    const text = htmlText(built('download'));
    for (const item of facts.tiers.free) expect(text).toContain(item);
    for (const item of facts.tiers.premium) expect(text).toContain(item.title);
    expect(text).not.toMatch(/£\s?\d/);
    expect(built('download')).toContain('"@type":"SoftwareApplication"');
  });

  it('has the Person JSON-LD on /about/', () => {
    expect(built('about')).toContain('"@type":"Person"');
  });

  it('puts the legal pages in the sitemap', () => {
    const sitemap = readFileSync(join(OUT, 'sitemap.xml'), 'utf8');
    for (const path of ['/privacy-policy/', '/terms/', '/guide/', '/uda/', '/uda/calculator/', '/nhs-contract-guide/']) {
      expect(sitemap).toContain(`https://udapulse.co.uk${path}<`);
    }
  });
});
