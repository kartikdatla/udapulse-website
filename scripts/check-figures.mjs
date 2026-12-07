#!/usr/bin/env node
// Every £ amount on the built site must be a value from content/app-facts.json (the contract money
// figures and the confirmed research rows). Worked examples are marked with data-example and skipped.
//   node scripts/check-figures.mjs [dir]   scans dir/**/*.html (default out/)
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { htmlSegments } from './html-text.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const NUMBER = String.raw`(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?`;

const toPence = (whole, decimals = '') => Number(whole.replace(/,/g, '')) * 100 + Number(decimals.padEnd(2, '0') || 0);

export function allowedAmounts(facts) {
  const allowed = new Set();
  const { contract } = facts;
  for (const value of [contract.urgentTotal, contract.urgentFixed, contract.urgentActivity, ...contract.pathways.map((p) => p.fee)]) {
    allowed.add(Math.round(value * 100));
  }
  // Research values, including the second figure of a range such as "£12,571-14,876".
  const amount = new RegExp(String.raw`£\s?${NUMBER}(?:\s*[-–]\s*£?\s?${NUMBER})?`, 'g');
  for (const row of facts.research) {
    for (const m of row.value.matchAll(amount)) {
      allowed.add(toPence(m[1], m[2]));
      if (m[3]) allowed.add(toPence(m[3], m[4]));
    }
  }
  return allowed;
}

let defaultAllowed = null;
function loadAllowed() {
  if (!defaultAllowed) {
    const facts = JSON.parse(readFileSync(join(ROOT, 'content', 'app-facts.json'), 'utf8'));
    defaultAllowed = allowedAmounts(facts);
  }
  return defaultAllowed;
}

export function checkFigures(html, allowed = loadAllowed()) {
  const problems = [];
  for (const segment of htmlSegments(html)) {
    if (segment.example) continue;
    for (const m of segment.text.matchAll(new RegExp(`£\\s?${NUMBER}`, 'g'))) {
      if (allowed.has(toPence(m[1], m[2]))) continue;
      const from = Math.max(0, m.index - 50);
      const context = segment.text.slice(from, m.index + m[0].length + 50).replace(/\s+/g, ' ').trim();
      problems.push({ figure: m[0], context });
    }
  }
  return problems;
}

export function htmlFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) files.push(...htmlFiles(path));
    else if (entry.name.endsWith('.html')) files.push(path);
  }
  return files;
}

export function checkFiguresInDir(dir) {
  const problems = [];
  for (const file of htmlFiles(dir)) {
    for (const problem of checkFigures(readFileSync(file, 'utf8'))) {
      problems.push({ file: relative(dir, file), ...problem });
    }
  }
  return problems;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const dir = resolve(process.argv[2] ?? join(ROOT, 'out'));
  const problems = checkFiguresInDir(dir);
  for (const p of problems) console.error(`${p.file}: ${p.figure} is not in app-facts.json ("${p.context}")`);
  if (problems.length) {
    console.error(`figure check failed: ${problems.length} figure(s) not from app-facts.json. Use <Fact>, or mark a worked example with data-example.`);
    process.exit(1);
  }
  console.log('figure check passed');
}
