import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { Metadata } from 'next';
import { parse as parseYaml } from 'yaml';
import { resolveFactTokens } from '@/lib/facts';
import { SITE } from '@/lib/site';

export type PageKind = 'answer' | 'guide' | 'feature' | 'role' | 'core';
export const PAGE_KINDS: PageKind[] = ['answer', 'guide', 'feature', 'role', 'core'];

export type PageMeta = {
  title: string;
  description: string;
  h1: string;
  answer: string;
  lastChecked: string;
  faq: { q: string; a: string }[];
  // Other pages, as "<kind>/<slug>", for example "answer/urgent-care-fee-2026-27" or "feature/logging".
  related: string[];
  kind: PageKind;
  howTo?: { name: string; steps: string[] };
};

export type Page = { kind: PageKind; slug: string; path: string; meta: PageMeta };

// The section above each kind of page, for breadcrumbs. Roles and core pages sit directly under home.
export const SECTIONS: Record<PageKind, { name: string; path: string } | null> = {
  answer: { name: 'UDA answers', path: '/uda/' },
  guide: { name: 'Guide', path: '/guide/' },
  feature: { name: 'Features', path: '/features/' },
  role: null,
  core: null,
};

const BASE_PATHS: Record<PageKind, string> = {
  answer: '/uda/',
  guide: '/guide/',
  feature: '/features/',
  role: '/for/',
  core: '/',
};

// Pages kept at an older URL.
export const PATH_OVERRIDES: Record<string, string> = {
  'answer/nhs-dental-contract-2026-27': '/nhs-contract-guide/',
  'answer/uda-calculator': '/uda/calculator/',
};

const CONTENT_DIR = join(process.cwd(), 'content');

export function pathFor(kind: PageKind, slug: string): string {
  return PATH_OVERRIDES[`${kind}/${slug}`] ?? `${BASE_PATHS[kind]}${slug}/`;
}

export function parseFrontmatter(source: string): { data: unknown; body: string } {
  const m = source.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/);
  if (!m) return { data: {}, body: source };
  return { data: parseYaml(m[1]) ?? {}, body: m[2] };
}

const isString = (v: unknown): v is string => typeof v === 'string' && v.trim().length > 0;

// Problems with a page's frontmatter; empty when it is complete.
export function validateMeta(data: unknown, kind: PageKind): string[] {
  const problems: string[] = [];
  const d = (data ?? {}) as Record<string, unknown>;
  for (const field of ['title', 'description', 'h1', 'answer'] as const) {
    if (!isString(d[field])) problems.push(`${field} is missing`);
  }
  if (!isString(d.lastChecked) || !/^\d{4}-\d{2}-\d{2}$/.test(d.lastChecked)) problems.push('lastChecked must be YYYY-MM-DD');
  if (d.kind !== kind) problems.push(`kind must be "${kind}"`);
  if (!Array.isArray(d.faq) || d.faq.some((f) => !f || !isString(f.q) || !isString(f.a))) {
    problems.push('faq must be a list of { q, a }');
  }
  if (!Array.isArray(d.related) || d.related.some((r) => !isString(r))) problems.push('related must be a list of "<kind>/<slug>"');
  if (d.howTo !== undefined) {
    const h = d.howTo as Record<string, unknown>;
    if (!h || !isString(h.name) || !Array.isArray(h.steps) || h.steps.length === 0 || h.steps.some((s) => !isString(s))) {
      problems.push('howTo must be { name, steps: [...] }');
    }
  }
  return problems;
}

function resolveMeta(data: PageMeta): PageMeta {
  return {
    ...data,
    title: resolveFactTokens(data.title),
    description: resolveFactTokens(data.description),
    h1: resolveFactTokens(data.h1),
    answer: resolveFactTokens(data.answer),
    faq: data.faq.map((f) => ({ q: resolveFactTokens(f.q), a: resolveFactTokens(f.a) })),
    howTo: data.howTo && { name: resolveFactTokens(data.howTo.name), steps: data.howTo.steps.map(resolveFactTokens) },
  };
}

export function getPage(kind: PageKind, slug: string): Page {
  const file = join(CONTENT_DIR, kind, `${slug}.mdx`);
  if (!existsSync(file)) throw new Error(`No page ${kind}/${slug}`);
  const { data } = parseFrontmatter(readFileSync(file, 'utf8'));
  const problems = validateMeta(data, kind);
  if (problems.length) throw new Error(`content/${kind}/${slug}.mdx: ${problems.join('; ')}`);
  return { kind, slug, path: pathFor(kind, slug), meta: resolveMeta(data as PageMeta) };
}

export function getPages(kind: PageKind): Page[] {
  const dir = join(CONTENT_DIR, kind);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((name) => name.endsWith('.mdx'))
    .sort()
    .map((name) => getPage(kind, name.replace(/\.mdx$/, '')));
}

export function getAllPages(): Page[] {
  return PAGE_KINDS.flatMap(getPages);
}

// "answer/what-is-a-uda" -> that page, or null.
export function resolveRef(ref: string): Page | null {
  const [kind, slug, ...rest] = ref.split('/');
  if (rest.length || !slug || !PAGE_KINDS.includes(kind as PageKind)) return null;
  return existsSync(join(CONTENT_DIR, kind, `${slug}.mdx`)) ? getPage(kind as PageKind, slug) : null;
}

export function relatedLinks(refs: string[]): { href: string; label: string }[] {
  return refs.map((ref) => {
    const page = resolveRef(ref);
    if (!page) throw new Error(`Related link "${ref}" is not a page`);
    return { href: page.path, label: page.meta.h1 };
  });
}

export function countSentences(text: string): number {
  return text
    .trim()
    .split(/(?<=[.!?])\s+(?=["'“‘(£0-9A-Z])/)
    .filter(Boolean).length;
}

export function pageMetadata(page: Page): Metadata {
  const { meta, path } = page;
  return {
    title: meta.title,
    description: meta.description,
    alternates: { canonical: path },
    openGraph: {
      title: meta.title,
      description: meta.description,
      url: `${SITE.url}${path}`,
      siteName: SITE.name,
      type: meta.kind === 'answer' ? 'article' : 'website',
      locale: 'en_GB',
      images: [{ url: '/images/og-image.jpg', width: 1200, height: 630 }],
    },
    twitter: { card: 'summary_large_image', title: meta.title, description: meta.description, images: ['/images/og-image.jpg'] },
  };
}
