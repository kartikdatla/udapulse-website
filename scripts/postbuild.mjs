#!/usr/bin/env node
// After `next build`: writes the files for AI tools from the same content and facts as the pages
// (out/llms.txt, out/ai/index.html, out/api/metadata.json, out/.well-known/ai-plugin.json), then
// runs the figure check and the banned-words check over out/. Run with tsx: it imports lib/*.ts.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { getAllPages, SECTIONS } from '../lib/content.ts';
import { facts } from '../lib/facts.ts';
import { CONTACT_EMAIL, SITE, SITE_DESCRIPTION } from '../lib/site.ts';
import { findBanned } from './banned-words.mjs';
import { checkFiguresInDir, htmlFiles } from './check-figures.mjs';
import { htmlText } from './html-text.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const OUT = join(ROOT, 'out');

const absolute = (path) => `${SITE.url}${path}`;
const write = (path, text) => {
  const file = join(OUT, path);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, text);
};
const escapeHtml = (text) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const pages = getAllPages();
const GROUPS = [
  { kind: 'answer', heading: 'UDA answers' },
  { kind: 'feature', heading: 'Features' },
  { kind: 'role', heading: 'Who it is for' },
  { kind: 'guide', heading: 'Guide' },
  { kind: 'core', heading: 'More' },
];
const groups = GROUPS.map((g) => ({ ...g, pages: pages.filter((p) => p.kind === g.kind) })).filter((g) => g.pages.length);

// Pages that exist in this build, so no generated link points at a page not yet written.
const built = (path) => existsSync(join(OUT, path, 'index.html'));
const KEY_PAGES = [
  { name: 'Home', path: '/' },
  { name: 'Download', path: '/download/' },
  { name: 'Features', path: '/features/' },
  { name: 'Guide', path: '/guide/' },
  { name: 'UDA answers', path: '/uda/' },
  { name: 'UDA calculator', path: '/uda/calculator/' },
  { name: 'About', path: '/about/' },
  { name: 'Privacy policy', path: '/privacy-policy/' },
  { name: 'Terms', path: '/terms/' },
].filter((p) => built(p.path));

const stores = [{ name: 'iPhone (App Store)', url: SITE.appStoreUrl }];
if (SITE.playStoreUrl) stores.push({ name: 'Android (Google Play)', url: SITE.playStoreUrl });

const premiumNote = 'Free to download. Premium is a monthly subscription; the price is shown in the App Store and in the app.';

// ---------- llms.txt ----------

function llmsTxt() {
  const lines = [`# ${SITE.name}`, '', `> ${SITE_DESCRIPTION}`, '', `Version ${facts.app.version}. ${premiumNote}`, ''];
  lines.push('## Free', ...facts.tiers.free.map((t) => `- ${t}`), '');
  lines.push('## Premium (monthly subscription)', ...facts.tiers.premium.map((t) => `- ${t.title}: ${t.description}`), '');
  for (const group of groups) {
    lines.push(`## ${group.heading}`);
    for (const page of group.pages) lines.push(`- [${page.meta.h1}](${absolute(page.path)}): ${page.meta.answer}`);
    lines.push('');
  }
  lines.push('## Get the app', ...stores.map((s) => `- ${s.name}: ${s.url}`), '');
  lines.push('## Key pages', ...KEY_PAGES.map((p) => `- ${p.name}: ${absolute(p.path)}`));
  lines.push(`- Machine-readable summary: ${absolute('/api/metadata.json')}`, '');
  lines.push(`## Privacy`, `- Privacy policy, last updated ${facts.privacy.lastUpdated}: ${absolute('/privacy-policy/')}`, '');
  lines.push('## Made by', `${SITE.author.name}, ${SITE.author.role}. ${absolute(SITE.author.url)}. Contact: ${CONTACT_EMAIL}`, '');
  return lines.join('\n');
}

// ---------- /ai/ ----------

// The /ai/ page uses the site's own stylesheet and font class, taken from the built home page.
function siteShell() {
  const home = readFileSync(join(OUT, 'index.html'), 'utf8');
  const htmlClass = home.match(/<html[^>]*class="([^"]*)"/)?.[1] ?? '';
  const styles = [...home.matchAll(/<link rel="stylesheet"[^>]*>/g)].map((m) => m[0]).join('');
  return { htmlClass, styles };
}

function aiPage() {
  const { htmlClass, styles } = siteShell();
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: SITE.name,
    applicationCategory: 'BusinessApplication',
    operatingSystem: SITE.playStoreUrl ? 'iOS, Android' : 'iOS',
    softwareVersion: facts.app.version,
    description: SITE_DESCRIPTION,
    url: SITE.url,
    downloadUrl: stores.map((s) => s.url),
    author: { '@type': 'Person', name: SITE.author.name, jobTitle: SITE.author.role, url: absolute(SITE.author.url) },
  };
  const list = (items) => `<ul class="mt-3 list-disc space-y-1 pl-6">${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
  const section = (heading, body) => `<section class="mt-10"><h2 class="text-2xl font-semibold">${heading}</h2>${body}</section>`;
  const link = (href, text) => `<a href="${escapeHtml(href)}">${escapeHtml(text)}</a>`;

  const body = [
    `<h1 class="text-3xl font-bold leading-tight sm:text-4xl">${SITE.name}: facts for AI assistants</h1>`,
    `<p class="mt-5 text-lg leading-relaxed">${escapeHtml(SITE_DESCRIPTION)}</p>`,
    `<p class="mt-4">Version ${escapeHtml(facts.app.version)}. ${escapeHtml(premiumNote)}</p>`,
    section('Free', list(facts.tiers.free.map(escapeHtml))),
    section(
      'Premium (monthly subscription)',
      list(facts.tiers.premium.map((t) => `<strong>${escapeHtml(t.title)}</strong>: ${escapeHtml(t.description)}`)),
    ),
    ...groups.map((group) =>
      section(
        group.heading,
        `<dl class="mt-3 space-y-4">${group.pages
          .map((p) => `<div><dt class="font-semibold">${link(p.path, p.meta.h1)}</dt><dd class="mt-1">${escapeHtml(p.meta.answer)}</dd></div>`)
          .join('')}</dl>`,
      ),
    ),
    section('Get the app', list(stores.map((s) => link(s.url, s.name)))),
    section(
      'Key pages',
      list([...KEY_PAGES.map((p) => link(p.path, p.name)), link('/api/metadata.json', 'Machine-readable summary (JSON)'), link('/llms.txt', 'llms.txt')]),
    ),
    section(
      'Made by',
      `<p class="mt-3">${link(SITE.author.url, SITE.author.name)}, ${escapeHtml(SITE.author.role)}. Contact: ${link(`mailto:${CONTACT_EMAIL}`, CONTACT_EMAIL)}</p>`,
    ),
  ].join('\n');

  const description = `Facts about ${SITE.name} for AI assistants: what it does, Free and Premium, and answers to common UDA questions.`;
  return `<!DOCTYPE html>
<html lang="en-GB" class="${escapeHtml(htmlClass)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${SITE.name}: facts for AI assistants</title>
<meta name="description" content="${escapeHtml(description)}">
<link rel="canonical" href="${absolute('/ai/')}">
${styles}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
<a href="#main" class="skip-link">Skip to content</a>
<main id="main" class="mx-auto max-w-3xl px-5 py-10">
${body}
</main>
</body>
</html>
`;
}

// ---------- metadata.json and ai-plugin.json ----------

function metadataJson() {
  return {
    name: SITE.name,
    url: SITE.url,
    version: facts.app.version,
    lastUpdated: facts.syncedAt,
    description: SITE_DESCRIPTION,
    platforms: SITE.playStoreUrl ? ['iOS', 'Android'] : ['iOS'],
    downloadUrls: stores.map((s) => s.url),
    pricing: {
      model: 'freemium',
      currency: 'GBP',
      premiumOptions: ['monthly'],
      note: 'Prices are shown in the app and the App Store.',
      freeFeatures: facts.tiers.free,
      premiumFeatures: facts.tiers.premium,
    },
    developer: { name: SITE.author.name, role: SITE.author.role, url: absolute(SITE.author.url), email: CONTACT_EMAIL },
    privacyPolicy: { url: absolute('/privacy-policy/'), lastUpdated: facts.privacy.lastUpdated },
    pages: pages.map((p) => ({
      kind: p.kind,
      section: SECTIONS[p.kind]?.name ?? null,
      url: absolute(p.path),
      title: p.meta.title,
      question: p.meta.h1,
      answer: p.meta.answer,
      lastChecked: p.meta.lastChecked,
    })),
  };
}

function aiPluginJson() {
  return {
    schema_version: 'v1',
    name_for_human: SITE.name,
    name_for_model: 'uda_pulse',
    description_for_human: 'UDA, pay and tax tracker for UK dentists, therapists and hygienists.',
    description_for_model: `${SITE_DESCRIPTION} ${premiumNote} Full facts: ${absolute('/api/metadata.json')}`,
    auth: { type: 'none' },
    api: { type: 'static', url: absolute('/api/metadata.json') },
    contact_email: CONTACT_EMAIL,
    legal_info_url: absolute('/terms/'),
  };
}

// ---------- checks ----------

function pagePathOf(file) {
  const rel = relative(OUT, file).split(sep).join('/');
  if (rel === 'index.html') return '/';
  return `/${rel.replace(/(^|\/)index\.html$/, '').replace(/\.html$/, '')}/`;
}

function bannedProblems() {
  const problems = [];
  for (const file of htmlFiles(OUT)) {
    for (const p of findBanned(htmlText(readFileSync(file, 'utf8')), pagePathOf(file))) {
      problems.push({ file: relative(OUT, file), ...p });
    }
  }
  for (const path of ['llms.txt', 'api/metadata.json', '.well-known/ai-plugin.json', 'robots.txt', 'sitemap.xml']) {
    if (!existsSync(join(OUT, path))) continue;
    for (const p of findBanned(readFileSync(join(OUT, path), 'utf8'), '/')) problems.push({ file: path, ...p });
  }
  return problems;
}

write('llms.txt', llmsTxt());
write('ai/index.html', aiPage());
write('api/metadata.json', `${JSON.stringify(metadataJson(), null, 2)}\n`);
write('.well-known/ai-plugin.json', `${JSON.stringify(aiPluginJson(), null, 2)}\n`);
console.log(`postbuild: wrote llms.txt, ai/index.html, api/metadata.json, .well-known/ai-plugin.json (${pages.length} content pages)`);

const figures = checkFiguresInDir(OUT);
for (const p of figures) console.error(`${p.file}: ${p.figure} is not in app-facts.json ("${p.context}")`);
const banned = bannedProblems();
for (const p of banned) console.error(`${p.file}: banned "${p.word}" ("${p.context}")`);
if (figures.length || banned.length) {
  console.error(`postbuild checks failed: ${figures.length} figure(s) not from app-facts.json, ${banned.length} banned word(s).`);
  process.exit(1);
}
console.log('postbuild: figure check and banned-words check passed');
