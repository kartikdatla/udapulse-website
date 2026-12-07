#!/usr/bin/env node
// A crawler with JavaScript off must get the whole answer. For every page in the sitemap, the HTML as
// served (no script run) holds its H1, its answer and, if it has FAQs, every question and answer.
// Run with tsx, as it reads the pages' frontmatter through lib/content.ts:
//   npx tsx scripts/check-static-text.mjs              reads out/ (after npm run build)
//   npx tsx scripts/check-static-text.mjs <base-url>   fetches every page from a deploy preview or the live site
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAQ_SECTION, HERO, WHAT_IT_IS } from '../content/home.ts';
import { getAllPages } from '../lib/content.ts';
import { SITE } from '../lib/site.ts';
import { decodeEntities, htmlText } from './html-text.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'out');
const base = process.argv[2]?.replace(/\/+$/, '');

const squash = (text) => text.replace(/\s+/g, ' ').trim();

// What each page must say. Pages without an entry (the features index, the legal pages, /ai/) need one H1.
const expected = new Map([
  ['/', { h1: HERO.h1, answer: WHAT_IT_IS.text, faq: FAQ_SECTION.items }],
  ...getAllPages().map((page) => [page.path, { h1: page.meta.h1, answer: page.meta.answer, faq: page.meta.faq }]),
]);

async function load(path) {
  if (base) {
    const res = await fetch(`${base}${path}`, { redirect: 'manual' });
    return res.status === 200 ? res.text() : { status: res.status };
  }
  const file = path.endsWith('/') ? join(OUT, path, 'index.html') : join(OUT, path);
  return existsSync(file) ? readFileSync(file, 'utf8') : { status: 404 };
}

// The text a reader sees: the body without scripts (so JSON-LD and the React payload do not count).
function visibleText(html) {
  const body = html.match(/<body[^>]*>([\s\S]*)<\/body>/i)?.[1] ?? html;
  return squash(htmlText(body.replace(/<script\b[\s\S]*?<\/script>/gi, '')));
}

function h1s(html) {
  return [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => squash(decodeEntities(m[1].replace(/<[^>]+>/g, ''))));
}

export function checkPage(html, want) {
  const problems = [];
  const headings = h1s(html);
  if (headings.length !== 1) problems.push(`${headings.length} H1s`);
  if (headings.length && !headings[0]) problems.push('empty H1');
  if (!want) return problems;
  const text = visibleText(html);
  if (headings[0] !== squash(want.h1)) problems.push(`H1 is "${headings[0] ?? ''}", not "${want.h1}"`);
  if (!text.includes(squash(want.answer))) problems.push(`answer missing: "${want.answer.slice(0, 80)}…"`);
  for (const f of want.faq) {
    if (!text.includes(squash(f.q))) problems.push(`FAQ question missing: "${f.q}"`);
    if (!text.includes(squash(f.a))) problems.push(`FAQ answer missing: "${f.a.slice(0, 80)}…"`);
  }
  return problems;
}

async function main() {
  const sitemap = await load('/sitemap.xml');
  if (typeof sitemap !== 'string') {
    console.error(`static text check: no sitemap.xml (${sitemap.status})`);
    process.exit(1);
  }
  const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => decodeEntities(m[1]).replace(SITE.url, ''));
  const problems = [];
  for (const path of paths) {
    const html = await load(path);
    if (typeof html !== 'string') {
      problems.push(`${path}: ${html.status}`);
      continue;
    }
    for (const p of checkPage(html, expected.get(path))) problems.push(`${path}: ${p}`);
  }
  // Every content page must be in the sitemap, or a crawler may never find it.
  for (const path of expected.keys()) if (!paths.includes(path)) problems.push(`${path}: not in sitemap.xml`);

  for (const p of problems) console.error(p);
  if (problems.length) {
    console.error(`static text check failed: ${problems.length} problem(s) over ${paths.length} pages`);
    process.exit(1);
  }
  console.log(`static text check passed: ${paths.length} pages from ${base ?? 'out/'}`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
