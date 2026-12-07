// A small HTML reader for the build checks: returns the text a reader or crawler gets, in pieces,
// each marked with whether it sits inside an element carrying data-example (a worked example).
// Script contents are skipped except JSON-LD; style contents are skipped; a few attributes that
// carry readable text (meta content, alt, title, aria-label) are included.

const VOID = new Set(['area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr']);
const TEXT_ATTRIBUTES = new Set(['content', 'alt', 'title', 'aria-label']);
const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', pound: '£', middot: '·', times: '×', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', ndash: '–', mdash: '—' };

export function decodeEntities(text) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (whole, code) => {
    if (code[0] === '#') {
      const n = code[1] === 'x' || code[1] === 'X' ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
      return n === 160 ? ' ' : String.fromCodePoint(n);
    }
    return NAMED[code.toLowerCase()] ?? whole;
  });
}

function parseAttributes(source) {
  const attributes = {};
  for (const m of source.matchAll(/([^\s=/>"']+)(?:\s*=\s*("[^"]*"|'[^']*'|[^\s>]+))?/g)) {
    const value = m[2] ?? '';
    attributes[m[1].toLowerCase()] = decodeEntities(value.replace(/^["']|["']$/g, ''));
  }
  return attributes;
}

export function htmlSegments(html) {
  const segments = [];
  const stack = [];
  const inExample = () => stack.some((entry) => entry.example);
  const push = (text, example) => {
    if (text.trim()) segments.push({ text, example });
  };
  let i = 0;
  while (i < html.length) {
    const lt = html.indexOf('<', i);
    if (lt < 0) {
      push(decodeEntities(html.slice(i)), inExample());
      break;
    }
    push(decodeEntities(html.slice(i, lt)), inExample());
    if (html.startsWith('<!--', lt)) {
      const end = html.indexOf('-->', lt);
      i = end < 0 ? html.length : end + 3;
      continue;
    }
    if (html[lt + 1] === '!' || html[lt + 1] === '?') {
      const end = html.indexOf('>', lt);
      i = end < 0 ? html.length : end + 1;
      continue;
    }
    // Find the end of the tag, stepping over quoted attribute values.
    let end = lt + 1;
    let quote = null;
    for (; end < html.length; end++) {
      const ch = html[end];
      if (quote) {
        if (ch === quote) quote = null;
      } else if (ch === '"' || ch === "'") {
        quote = ch;
      } else if (ch === '>') {
        break;
      }
    }
    const tag = html.slice(lt + 1, end);
    i = end + 1;

    if (tag.startsWith('/')) {
      const name = tag.slice(1).trim().toLowerCase();
      const index = stack.map((entry) => entry.name).lastIndexOf(name);
      if (index >= 0) stack.length = index;
      continue;
    }

    const name = (tag.match(/^[^\s/>]+/)?.[0] ?? '').toLowerCase();
    const attributes = parseAttributes(tag.slice(name.length));
    const example = 'data-example' in attributes && attributes['data-example'] !== 'false';
    const exampleHere = inExample() || example;
    for (const [key, value] of Object.entries(attributes)) {
      if (TEXT_ATTRIBUTES.has(key)) push(value, exampleHere);
    }

    if (name === 'script' || name === 'style') {
      const close = html.toLowerCase().indexOf(`</${name}`, i);
      const body = html.slice(i, close < 0 ? html.length : close);
      if (name === 'script' && attributes.type === 'application/ld+json') {
        push(body.replace(/\\u00a3/gi, '£'), exampleHere);
      }
      const after = close < 0 ? html.length : html.indexOf('>', close);
      i = after < 0 ? html.length : after + 1;
      continue;
    }

    if (VOID.has(name) || tag.endsWith('/')) continue;
    stack.push({ name, example });
  }
  return segments;
}

export function htmlText(html) {
  return htmlSegments(html)
    .map((s) => s.text)
    .join(' ')
    .replace(/\s+/g, ' ');
}
