import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, sep } from 'node:path';
import { describe, expect, it } from 'vitest';
import { getPage } from '../lib/content';
import { htmlText } from '../scripts/html-text.mjs';

// Reads the built HTML as a crawler with JavaScript off would: run after `npm run build`.
const OUT = join(process.cwd(), 'out');

describe('built answer page', () => {
  const page = getPage('answer', 'what-is-a-uda');
  const html = readFileSync(join(OUT, 'uda', 'what-is-a-uda', 'index.html'), 'utf8');
  const text = htmlText(html);

  it('has one H1, the answer and every FAQ in the HTML', () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    expect(html).toMatch(new RegExp(`<h1[^>]*>${page.meta.h1.replace('?', '\\?')}</h1>`));
    expect(text).toContain(page.meta.answer);
    for (const f of page.meta.faq) {
      expect(text).toContain(f.q);
      expect(text).toContain(f.a);
    }
  });

  it('has the byline, last checked date and JSON-LD', () => {
    expect(text).toContain('NHS dentist, GDC registered');
    expect(html).toContain('href="/about/"');
    expect(text).toContain('Last checked: 7 December 2026');
    expect(html.match(/<script type="application\/ld\+json">/g)).toHaveLength(3);
  });
});

describe('sitemap', () => {
  it('lists every built page except the 404', () => {
    const sitemap = readFileSync(join(OUT, 'sitemap.xml'), 'utf8');
    const listed = new Set([...sitemap.matchAll(/<loc>https:\/\/udapulse\.co\.uk([^<]*)<\/loc>/g)].map((m) => m[1]));
    const built = readdirSync(OUT, { recursive: true, encoding: 'utf8' })
      .filter((file) => file === 'index.html' || file.endsWith(`${sep}index.html`))
      .map((file) => `/${file.slice(0, -'index.html'.length).split(sep).join('/')}`)
      .filter((path) => path !== '/404/');
    expect(built.filter((path) => !listed.has(path))).toEqual([]);
  });
});

describe('generated files', () => {
  it('writes llms.txt, /ai/, metadata.json, ai-plugin.json, sitemap and robots', () => {
    for (const file of ['llms.txt', 'ai/index.html', 'api/metadata.json', '.well-known/ai-plugin.json', 'sitemap.xml', 'robots.txt']) {
      expect(existsSync(join(OUT, file)), file).toBe(true);
    }
    const metadata = JSON.parse(readFileSync(join(OUT, 'api', 'metadata.json'), 'utf8'));
    expect(metadata.pricing.premiumOptions).toEqual(['monthly']);
    expect(readFileSync(join(OUT, 'sitemap.xml'), 'utf8')).toContain('<lastmod>2026-12-07</lastmod>');
    expect(readFileSync(join(OUT, 'robots.txt'), 'utf8')).toContain('Sitemap: https://udapulse.co.uk/sitemap.xml');
  });
});
