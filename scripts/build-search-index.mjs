#!/usr/bin/env node
// Writes public/guide-index.json, the guide search index: [{ slug, title, headings, text }] in reading
// order. Runs before `next build` (npm "prebuild"), with tsx, as it reads lib/*.ts.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { GUIDE_ORDER } from '../components/guide/chapters.ts';
import { getPage, parseFrontmatter } from '../lib/content.ts';
import { fact } from '../lib/facts.ts';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const GUIDE_DIR = join(ROOT, 'content', 'guide');
const OUT_FILE = join(ROOT, 'public', 'guide-index.json');

// MDX body to plain text: figures filled in from app-facts, markup removed.
export function mdxText(body) {
  return body
    .replace(/^\s*(import|export)\s.*$/gm, '')
    .replace(/<Fact\s+k="([\w.]+)"(?:\s+format="(\w+)")?\s*\/>/g, (_, key, format) => fact(key, format))
    .replace(/\{[^{}]*\}/g, ' ')
    .replace(/<\/?[A-Za-z][^>]*>/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\s*(?:[-*]|\d+\.)\s+/gm, '')
    .replace(/\*\*|__|`/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function mdxHeadings(body) {
  return [...body.matchAll(/^#{2,3}\s+(.+)$/gm)].map((m) => mdxText(m[1]));
}

export function buildGuideIndex() {
  const files = readdirSync(GUIDE_DIR)
    .filter((name) => name.endsWith('.mdx'))
    .map((name) => name.replace(/\.mdx$/, ''));
  const unordered = files.filter((slug) => !GUIDE_ORDER.includes(slug));
  const missing = GUIDE_ORDER.filter((slug) => !files.includes(slug));
  if (unordered.length || missing.length) {
    throw new Error(
      `components/guide/chapters.ts and content/guide disagree: not in GUIDE_ORDER [${unordered.join(', ')}], no file for [${missing.join(', ')}]`,
    );
  }
  return GUIDE_ORDER.map((slug) => {
    const { meta } = getPage('guide', slug);
    const { body } = parseFrontmatter(readFileSync(join(GUIDE_DIR, `${slug}.mdx`), 'utf8'));
    const text = [
      meta.answer,
      meta.description,
      mdxText(body),
      ...(meta.howTo?.steps ?? []),
      ...meta.faq.flatMap((f) => [f.q, f.a]),
    ].join(' ');
    return { slug, title: meta.h1, headings: mdxHeadings(body), text: text.replace(/\s+/g, ' ').trim() };
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const index = buildGuideIndex();
  writeFileSync(OUT_FILE, `${JSON.stringify(index)}\n`);
  console.log(`guide search index: ${index.length} chapters, ${Math.round(JSON.stringify(index).length / 1024)} KB`);
}
