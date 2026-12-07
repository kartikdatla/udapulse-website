#!/usr/bin/env node
// Reads facts from the app repo (read only) and writes content/app-facts.json and lib/pace.ts.
//   node scripts/sync-from-app.mjs [--app "../UDA Pulse"]           write the files
//   node scripts/sync-from-app.mjs --check [--app "../UDA Pulse"]   fail if the committed files are stale
// --check passes silently when the app repo is absent (Netlify builds from the committed JSON).
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const FACTS_PATH = join(ROOT, 'content', 'app-facts.json');
const PACE_PATH = join(ROOT, 'lib', 'pace.ts');

// ---------- small parsing helpers ----------

const STRING = String.raw`'(?:[^'\\]|\\.)*'|"(?:[^"\\]|\\.)*"`;

function unquote(literal) {
  const body = literal.slice(1, -1);
  return body.replace(/\\(u\{?[0-9a-fA-F]+\}?|.)/g, (_, esc) => {
    if (esc.startsWith('u')) return String.fromCodePoint(parseInt(esc.replace(/[u{}]/g, ''), 16));
    return { n: '\n', t: '\t' }[esc] ?? esc;
  });
}

function parseLiteral(raw, where) {
  const text = raw.trim();
  if (/^-?\d+(\.\d+)?$/.test(text)) return Number(text);
  if (new RegExp(`^(${STRING})$`).test(text)) return unquote(text);
  throw new Error(`${where}: not a simple literal: ${text}`);
}

function constValue(src, name, file) {
  const m = src.match(new RegExp(String.raw`(?:^|\n)\s*(?:export\s+)?const\s+${name}\s*(?::[^=]+)?=\s*([^;\n]+);`));
  if (!m) throw new Error(`${file}: constant ${name} not found`);
  return parseLiteral(m[1], `${file} ${name}`);
}

// The body of the first [...] or {...} after `startPattern` (and after its `=`, when `afterEquals`).
function block(src, startPattern, file, afterEquals = true) {
  const start = src.search(startPattern);
  if (start < 0) throw new Error(`${file}: ${startPattern} not found`);
  const searchFrom = afterEquals ? src.indexOf('=', start) : start;
  const from = src.slice(searchFrom).search(/[[{]/) + searchFrom;
  const opener = src[from];
  const closer = opener === '[' ? ']' : '}';
  let depth = 0;
  for (let i = from; i < src.length; i++) {
    const ch = src[i];
    if (ch === "'" || ch === '"') {
      i++;
      while (i < src.length && src[i] !== ch) i += src[i] === '\\' ? 2 : 1;
      continue;
    }
    if (ch === opener) depth++;
    if (ch === closer && --depth === 0) return src.slice(from + 1, i);
  }
  throw new Error(`${file}: unterminated block for ${startPattern}`);
}

function enumValues(src, name, file) {
  const body = block(src, new RegExp(`export enum ${name}\\s*\\{`), file, false);
  const out = {};
  for (const m of body.matchAll(new RegExp(String.raw`(\w+)\s*=\s*(${STRING})`, 'g'))) out[m[1]] = unquote(m[2]);
  return out;
}

function enumRecord(src, constName, enumName, file) {
  const members = enumValues(src, enumName, file);
  const body = block(src, new RegExp(`export const ${constName}\\s*:`), file);
  const out = {};
  for (const m of body.matchAll(new RegExp(String.raw`\[${enumName}\.(\w+)\]\s*:\s*([^,\n]+),`, 'g'))) {
    if (!(m[1] in members)) throw new Error(`${file}: ${enumName}.${m[1]} is not a member`);
    out[members[m[1]]] = parseLiteral(m[2], `${file} ${constName}`);
  }
  if (Object.keys(out).length === 0) throw new Error(`${file}: ${constName} is empty`);
  return out;
}

function stringsIn(text) {
  return [...text.matchAll(new RegExp(STRING, 'g'))].map((m) => unquote(m[0]));
}

// ---------- the privacy policy, from JSX to text ----------

// Splits JSX into tags, {expressions} and text, keeping braces and quotes inside tags together.
function jsxTokens(src) {
  const tokens = [];
  let i = 0;
  const skipBalanced = (from) => {
    let depth = 0;
    for (let j = from; j < src.length; j++) {
      const ch = src[j];
      if (ch === "'" || ch === '"' || ch === '`') {
        j++;
        while (j < src.length && src[j] !== ch) j += src[j] === '\\' ? 2 : 1;
        continue;
      }
      if (ch === '{') depth++;
      if (ch === '}' && --depth === 0) return j;
    }
    throw new Error('unbalanced braces in privacy policy');
  };
  while (i < src.length) {
    if (src[i] === '<') {
      let j = i + 1;
      for (; j < src.length && src[j] !== '>'; j++) {
        if (src[j] === '{') j = skipBalanced(j);
        else if (src[j] === '"') j = src.indexOf('"', j + 1);
      }
      tokens.push({ type: 'tag', raw: src.slice(i, j + 1) });
      i = j + 1;
    } else if (src[i] === '{') {
      const j = skipBalanced(i);
      tokens.push({ type: 'expr', raw: src.slice(i + 1, j).trim() });
      i = j + 1;
    } else {
      let j = i;
      while (j < src.length && src[j] !== '<' && src[j] !== '{') j++;
      tokens.push({ type: 'text', raw: src.slice(i, j) });
      i = j;
    }
  }
  return tokens;
}

// JSX whitespace: lines are trimmed where they meet a line break, blank lines dropped, the rest joined by a space.
function jsxText(raw) {
  if (!raw.includes('\n')) return raw;
  const lines = raw.split('\n');
  const kept = [];
  lines.forEach((line, index) => {
    let text = line;
    if (index > 0) text = text.replace(/^\s+/, '');
    if (index < lines.length - 1) text = text.replace(/\s+$/, '');
    if (text) kept.push(text);
  });
  return kept.join(' ');
}

function parsePrivacy(src, file) {
  const lastUpdated = constValue(src, 'POLICY_LAST_UPDATED', file);
  const effective = src.match(/Effective date:\s*([^<\n]+)/);
  if (!effective) throw new Error(`${file}: effective date not found`);
  const start = src.indexOf('Last updated: {POLICY_LAST_UPDATED}');
  const bodyStart = src.indexOf('</Text>', start) + '</Text>'.length;
  const bodyEnd = src.indexOf('<View style={[styles.footer');
  if (start < 0 || bodyEnd < 0) throw new Error(`${file}: policy body not found`);

  const intro = [];
  const sections = [];
  let current = null;
  let buffer = null;
  const textStack = [];

  const flush = () => {
    if (buffer === null) return;
    const paragraphs = buffer
      .replace(/\*\*(\s*)([^*]*?)(\s*)\*\*/g, '$1**$2**$3')
      .split(/\n{2,}/)
      .map((p) => p.split('\n').map((l) => l.trim()).join('\n').trim())
      .filter(Boolean);
    (current ? current.paragraphs : intro).push(...paragraphs);
    buffer = null;
  };

  for (const token of jsxTokens(src.slice(bodyStart, bodyEnd))) {
    if (token.type === 'tag') {
      const tag = token.raw;
      const section = tag.match(/^<Section title="([^"]+)">$/);
      if (section) {
        current = { heading: section[1], paragraphs: [] };
        sections.push(current);
      } else if (tag === '</Section>') {
        current = null;
      } else if (tag === '<P>') {
        buffer = '';
      } else if (tag === '</P>') {
        flush();
      } else if (tag.startsWith('<Text')) {
        const kind = /styles\.(paragraph|linkText)/.test(tag) ? 'block' : /fontWeight/.test(tag) ? 'bold' : 'other';
        if (kind === 'other') throw new Error(`${file}: unexpected text style ${tag}`);
        textStack.push(kind);
        if (kind === 'block') buffer = '';
        else buffer += '**';
      } else if (tag === '</Text>') {
        const kind = textStack.pop();
        if (kind === 'block') flush();
        else buffer += '**';
      } else if (!/^<\/?TouchableOpacity/.test(tag)) {
        throw new Error(`${file}: unexpected tag ${tag}`);
      }
    } else if (token.type === 'expr') {
      if (buffer === null) continue;
      if (token.raw === 'POLICY_LAST_UPDATED') buffer += lastUpdated;
      else if (new RegExp(`^(${STRING})$`).test(token.raw)) buffer += unquote(token.raw);
      else throw new Error(`${file}: unexpected expression {${token.raw}}`);
    } else if (buffer !== null) {
      buffer += jsxText(token.raw);
    } else if (token.raw.trim()) {
      throw new Error(`${file}: text outside a paragraph: ${token.raw.trim()}`);
    }
  }

  return { lastUpdated, effectiveDate: effective[1].trim(), intro, sections };
}

// ---------- the research file ----------

// Confirmed rows with no source to cite; reported by `npm run sync`.
const skippedResearch = [];

function clean(cell) {
  return cell.replace(/\*\*/g, '').trim();
}

function parseResearch(md) {
  const lines = md.split('\n');
  const shortNames = {};
  for (const line of lines) {
    const m = line.match(/^- ([A-Za-z0-9-]+) = .+ — (https?:\/\/\S+)\s*$/);
    if (m) shortNames[m[1]] = m[2];
  }

  const urlFor = (source) => {
    const candidates = [];
    const url = source.match(/https?:\/\/[^\s;)]+/);
    if (url) candidates.push({ at: url.index, url: url[0].replace(/[.,]$/, '') });
    for (const [name, href] of Object.entries(shortNames)) {
      const m = source.match(new RegExp(`(?<![A-Za-z0-9-])${name}(?![A-Za-z0-9-])`));
      if (m) candidates.push({ at: m.index, url: href });
    }
    candidates.sort((a, b) => a.at - b.at);
    return candidates[0]?.url ?? null;
  };

  // A table without a Source column takes its source from a "Sources:" note below it.
  const sourcesNote = (from) => {
    for (let i = from; i < lines.length; i++) {
      if (lines[i].startsWith('#') || lines[i].startsWith('|')) return null;
      if (lines[i].startsWith('Sources:')) {
        const parts = [lines[i].replace(/^Sources:\s*/, '')];
        for (let j = i + 1; j < lines.length && lines[j].startsWith('- '); j++) parts.push(lines[j].slice(2));
        const text = parts.filter(Boolean).join('; ');
        const urls = [...text.matchAll(/https?:\/\/[^\s;)]+/g)];
        const last = urls[urls.length - 1];
        return last ? text.slice(0, last.index + last[0].length) : text;
      }
    }
    return null;
  };

  const rows = [];
  let h2 = '';
  let h3 = '';
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.startsWith('## ')) {
      h2 = line.slice(3).trim();
      h3 = '';
      continue;
    }
    if (line.startsWith('### ')) {
      h3 = line.slice(4).trim();
      continue;
    }
    if (!(line.startsWith('|') && lines[i + 1]?.startsWith('|---'))) continue;

    const cells = (row) => row.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map(clean);
    const header = cells(line).map((h) => h.toLowerCase());
    let end = i + 2;
    while (end < lines.length && lines[end].startsWith('|')) end++;

    const col = (test) => header.findIndex(test);
    const statusCol = col((h) => h.startsWith('status'));
    const sourceCol = col((h) => h.startsWith('source'));
    const yearCol = col((h) => h === 'year');
    const valueCol = col((h) => h === 'value' || h === 'finding' || h === 'primary source value');
    const rateCol = col((h) => h === 'rate');
    const yearCols = header.map((h, index) => ({ index, year: h.match(/^(\d{4}\/\d{2})/)?.[1] })).filter((c) => c.year);
    const note = sourceCol < 0 ? sourcesNote(end) : null;
    const section = h3 ? `${h2} / ${h3}` : h2;

    let previousSource = '';
    let previousUrl = null;
    for (let r = i + 2; r < end; r++) {
      const row = cells(lines[r]);
      let source = sourceCol >= 0 ? row[sourceCol] : note ?? '';
      let sourceUrl;
      if (source.toLowerCase() === 'same') {
        source = previousSource;
        sourceUrl = previousUrl;
      } else {
        sourceUrl = source ? urlFor(source) : null;
      }
      previousSource = source;
      previousUrl = sourceUrl;

      const status = (row[statusCol] ?? '').toLowerCase();
      if (!status.startsWith('confirmed')) continue;
      if (!source) {
        skippedResearch.push(row[0]);
        continue;
      }
      const item = rateCol >= 0 ? `${row[0]} (${row[rateCol]})` : row[0];
      if (yearCols.length) {
        // One filled year cell with the rest blank is a note that spans the years, not a figure for that year.
        const spanning = yearCols.filter(({ index }) => row[index]).length === 1 && yearCols.length > 1;
        let previousValue = '';
        for (const { index, year } of yearCols) {
          const value = row[index].toLowerCase() === 'same' ? previousValue : row[index];
          previousValue = value;
          if (value) rows.push({ section, item, value, year: spanning ? '' : year, source, sourceUrl });
        }
      } else {
        const value = row[valueCol];
        if (value) rows.push({ section, item, value, year: yearCol >= 0 ? row[yearCol] : '', source, sourceUrl });
      }
    }
    i = end - 1;
  }
  return rows;
}

// ---------- assemble ----------

export function readFacts(appDir) {
  const read = (rel) => readFileSync(join(appDir, rel), 'utf8');

  const contractFile = 'src/constants/nhsContract.ts';
  const contract = read(contractFile);
  const typesFile = 'src/types/index.ts';
  const types = read(typesFile);

  const band2026 = enumValues(types, 'Band2026', typesFile);
  const labels2026 = enumRecordStrings(types, 'BAND_2026_LABELS', 'Band2026', typesFile, band2026);
  const feesBody = block(contract, /export const PATHWAY_FEES\s*:/, contractFile);
  const pathwayStart = constValue(contract, 'COMPLEX_CARE_PATHWAYS_START', contractFile);
  const pathways = [...feesBody.matchAll(/(\w+)\s*:\s*(\w+)\s*,/g)].map((m) => ({
    id: m[1],
    name: labels2026[m[1]],
    fee: constValue(contract, m[2], contractFile),
    start: pathwayStart,
  }));
  if (pathways.length === 0 || pathways.some((p) => !p.name)) throw new Error(`${contractFile}: pathways not parsed`);

  const bandUdas = enumRecord(types, 'UDA_VALUES', 'Band', typesFile);
  // The urgent value in UDA_VALUES (1.2) applies only up to 31 March 2026; it is carried separately below.
  delete bandUdas.urgent;
  const udas2026 = Object.fromEntries(
    Object.entries(enumRecord(types, 'UDA_VALUES_2026', 'Band2026', typesFile)).filter(([, v]) => v > 0),
  );

  const holidaysFile = 'src/constants/bankHolidays.generated.ts';
  const bankHolidays = [];
  for (const m of read(holidaysFile).matchAll(
    new RegExp(String.raw`\{\s*name:\s*(${STRING}),\s*date:\s*'(\d{4}-\d{2}-\d{2})',\s*regions:\s*\[([^\]]*)\]\s*\}`, 'g'),
  )) {
    bankHolidays.push({ name: unquote(m[1]), date: m[2], regions: stringsIn(m[3]) });
  }
  if (bankHolidays.length === 0) throw new Error(`${holidaysFile}: no bank holidays parsed`);

  const tiersFile = 'src/data/tiers.ts';
  const tiers = read(tiersFile);
  const free = stringsIn(block(tiers, /export const FREE_TIER\s*:/, tiersFile));
  const premium = [
    ...block(tiers, /export const PREMIUM_LINES\s*:/, tiersFile).matchAll(
      new RegExp(String.raw`title:\s*(${STRING}),\s*description:\s*(${STRING})`, 'g'),
    ),
  ].map((m) => ({ title: unquote(m[1]), description: unquote(m[2]) }));

  const appJson = JSON.parse(read('app.json'));
  const pace = read('src/engine/pace.ts');

  return {
    app: { version: appJson.expo.version, build: String(appJson.expo.ios.buildNumber) },
    contract: {
      urgentTotal: constValue(contract, 'URGENT_CARE_TOTAL_FEE', contractFile),
      urgentFixed: constValue(contract, 'URGENT_CARE_FIXED_FEE', contractFile),
      urgentActivity: constValue(contract, 'URGENT_CARE_ACTIVITY_FEE', contractFile),
      urgentPer10k: constValue(contract, 'URGENT_TREATMENTS_PER_10K', contractFile),
      urgentRuleStart: constValue(contract, 'URGENT_RULE_START', contractFile),
      urgentUdasBefore2026: constValue(contract, 'URGENT_UDA_VALUE_BEFORE_2026', contractFile),
      dentureRepairStart: constValue(contract, 'DENTURE_REPAIR_2_UDA_START', contractFile),
      bandUdas,
      udas2026,
      pathways,
    },
    pace: {
      tolerancePct: constValue(read('src/utils/contractTerms.ts'), 'DEFAULT_CLAWBACK_TOLERANCE_PCT', 'src/utils/contractTerms.ts'),
      lowConfidenceDays: constValue(pace, 'LOW_CONFIDENCE_DAYS', 'src/engine/pace.ts'),
    },
    bankHolidays,
    tiers: { free, premium },
    privacy: parsePrivacy(read('src/screens/legal/PrivacyPolicyScreen.tsx'), 'PrivacyPolicyScreen.tsx'),
    research: parseResearch(read('docs/research/2026-11-15-figures.md')),
  };
}

function enumRecordStrings(src, constName, enumName, file, members) {
  const body = block(src, new RegExp(`export const ${constName}\\s*:`), file);
  const out = {};
  for (const m of body.matchAll(new RegExp(String.raw`\[${enumName}\.(\w+)\]\s*:\s*(${STRING})`, 'g'))) {
    out[members[m[1]]] = unquote(m[2]);
  }
  return out;
}

export function paceSource(appDir) {
  const src = readFileSync(join(appDir, 'src/engine/pace.ts'), 'utf8');
  const importLine = "import type { ClawbackScope } from '../types';";
  if (!src.includes(importLine)) throw new Error('src/engine/pace.ts: expected import of ClawbackScope has changed');
  const rest = src.replace(importLine, "export type ClawbackScope = 'whole_shortfall' | 'below_tolerance';");
  if (/^import /m.test(rest)) throw new Error('src/engine/pace.ts: has imports this copy cannot resolve');
  return `// Copied from the app's src/engine/pace.ts by scripts/sync-from-app.mjs. Do not edit by hand.\n${rest}`;
}

function sortKeys(value) {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.keys(value).sort().map((k) => [k, sortKeys(value[k])]));
  }
  return value;
}

export function serialise(facts) {
  return `${JSON.stringify(sortKeys(facts), null, 2)}\n`;
}

function withoutSyncedAt(text) {
  const { syncedAt, ...rest } = JSON.parse(text);
  void syncedAt;
  return serialise(rest);
}

function main() {
  const args = process.argv.slice(2);
  const check = args.includes('--check');
  const appIndex = args.indexOf('--app');
  const appDir = resolve(ROOT, appIndex >= 0 ? args[appIndex + 1] : '../UDA Pulse');

  if (!existsSync(join(appDir, 'src/constants/nhsContract.ts'))) {
    if (check) return;
    console.error(`app repo not found at ${appDir}`);
    process.exit(1);
  }

  const today = new Date().toISOString().slice(0, 10);
  const facts = readFacts(appDir);
  const pace = paceSource(appDir);

  if (check) {
    const dir = mkdtempSync(join(tmpdir(), 'app-facts-'));
    const fresh = join(dir, 'app-facts.json');
    writeFileSync(fresh, serialise({ syncedAt: today, ...facts }));
    const committed = existsSync(FACTS_PATH) ? readFileSync(FACTS_PATH, 'utf8') : '{}';
    const committedPace = existsSync(PACE_PATH) ? readFileSync(PACE_PATH, 'utf8') : '';
    if (withoutSyncedAt(committed) !== withoutSyncedAt(readFileSync(fresh, 'utf8')) || committedPace !== pace) {
      console.error('app facts are stale: run npm run sync');
      process.exit(1);
    }
    return;
  }

  // Keep the old syncedAt when nothing changed, so a sync with no changes leaves the file alone.
  const previous = existsSync(FACTS_PATH) ? readFileSync(FACTS_PATH, 'utf8') : null;
  const unchanged = previous && withoutSyncedAt(previous) === serialise(facts);
  const syncedAt = unchanged ? JSON.parse(previous).syncedAt : today;
  writeFileSync(FACTS_PATH, serialise({ syncedAt, ...facts }));
  writeFileSync(PACE_PATH, pace);
  for (const item of skippedResearch) console.warn(`research: skipped "${item}" (confirmed, but no source)`);
  console.log(`app facts ${unchanged ? 'unchanged' : 'written'}: ${facts.research.length} research rows, app ${facts.app.version} (${facts.app.build})`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
