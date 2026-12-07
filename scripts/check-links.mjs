#!/usr/bin/env node
// Every link on the built site, followed from the home page with linkinator. A broken link to a page
// of this site fails the check. Links to other sites are checked once and only reported: a slow or
// unreachable outside site does not fail the build.
//   node scripts/check-links.mjs [dir]   (default out/)
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { LinkChecker, LinkState } from 'linkinator';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const dir = resolve(process.argv[2] ?? join(ROOT, 'out'));

// linkinator serves the folder itself and reports this site's links as paths under it.
const { links } = await new LinkChecker().check({
  path: dir,
  recurse: true,
  checkFragments: true,
  timeout: 15000,
  concurrency: 25,
  retry: true,
  // Canonical and Open Graph links name udapulse.co.uk: check those pages in this build, not the live site.
  urlRewriteExpressions: [{ pattern: /^https:\/\/udapulse\.co\.uk(?=\/|$)/, replacement: '' }],
});

const isInternal = (url) => !/^https?:\/\//i.test(url) || /^https?:\/\/(localhost|127\.0\.0\.1)[:/]/i.test(url);
const broken = links.filter((l) => l.state === LinkState.BROKEN);
const internal = broken.filter((l) => isInternal(l.url));
const external = broken.filter((l) => !isInternal(l.url));
const describe = (l) => {
  const detail = l.status ? String(l.status) : (l.failureDetails?.[0]?.message ?? 'no response');
  return `${l.url} (${detail}) on ${l.parent ?? 'start page'}`;
};

const pages = new Set(links.filter((l) => isInternal(l.url)).map((l) => l.url.split('#')[0]));
console.log(`link check: ${links.length} links, ${pages.size} distinct addresses on this site`);
if (external.length) {
  console.warn(`link check: ${external.length} link(s) to other sites did not answer as expected (reported, not failed):`);
  for (const l of external) console.warn(`  ${describe(l)}`);
}
if (internal.length) {
  for (const l of internal) console.error(`broken: ${describe(l)}`);
  console.error(`link check failed: ${internal.length} broken link(s) to this site`);
  process.exit(1);
}
console.log('link check passed: no broken links to this site');
