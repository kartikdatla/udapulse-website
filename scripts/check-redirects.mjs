#!/usr/bin/env node
// Old URLs keep working after a deploy: the 301s land where they should and every pre-redesign URL
// still answers 200.
//   node scripts/check-redirects.mjs <base-url>   for example a Netlify deploy preview or https://udapulse.co.uk

const REDIRECTS = [
  { from: '/privacy', to: '/privacy-policy/' },
  { from: '/uda-pulse/guide', to: '/guide' },
  { from: '/uda/uda-calculator/', to: '/uda/calculator/' },
  { from: '/nhs-contract-guide.html', to: '/nhs-contract-guide/' },
];

// Every URL the site had before the redesign.
const KEPT = [
  '/',
  '/guide/',
  '/nhs-contract-guide/',
  '/privacy-policy/',
  '/terms/',
  '/ai/',
  '/llms.txt',
  '/api/metadata.json',
  '/.well-known/ai-plugin.json',
  '/sitemap.xml',
  '/robots.txt',
];

async function checkRedirects(base) {
  const problems = [];
  for (const { from, to } of REDIRECTS) {
    const res = await fetch(`${base}${from}`, { redirect: 'manual' });
    const location = res.headers.get('location');
    const landed = location ? new URL(location, `${base}${from}`).pathname : null;
    if (res.status !== 301 || landed !== to) {
      problems.push(`${from}: expected 301 to ${to}, got ${res.status}${location ? ` to ${location}` : ''}`);
    }
  }
  for (const path of KEPT) {
    const res = await fetch(`${base}${path}`, { redirect: 'manual' });
    if (res.status !== 200) problems.push(`${path}: expected 200, got ${res.status}`);
  }
  return problems;
}

const base = process.argv[2]?.replace(/\/+$/, '');
if (!base) {
  console.error('usage: node scripts/check-redirects.mjs <base-url>');
  process.exit(2);
}
const problems = await checkRedirects(base);
for (const p of problems) console.error(p);
if (problems.length) {
  console.error(`redirect check failed: ${problems.length} problem(s) at ${base}`);
  process.exit(1);
}
console.log(`redirect check passed: ${REDIRECTS.length} redirects and ${KEPT.length} kept URLs at ${base}`);
