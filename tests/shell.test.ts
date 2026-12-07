import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { SITE } from '../lib/site';

const OUT = join(process.cwd(), 'out');

function linkedCss(html: string): string {
  const hrefs = [...html.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+\.css)"/g)].map((m) => m[1]);
  return hrefs.map((href) => readFileSync(join(OUT, href), 'utf8')).join('\n');
}

describe('built shell', () => {
  it('writes out/index.html', () => {
    expect(existsSync(join(OUT, 'index.html'))).toBe(true);
  });

  it('has a skip link, the App Store link and the Outfit typeface', () => {
    const html = readFileSync(join(OUT, 'index.html'), 'utf8');
    expect(html).toContain('<a href="#main"');
    expect(html).toContain(SITE.appStoreUrl);
    expect(html + linkedCss(html)).toMatch(/font-family:[^;}]*Outfit/i);
  });

  it('keeps the redirects file', () => {
    const redirects = readFileSync(join(OUT, '_redirects'), 'utf8');
    expect(redirects).toContain('/privacy  /privacy-policy/  301');
  });
});
