// Guide search: a small token score over public/guide-index.json, no library.
export type GuideEntry = { slug: string; title: string; headings: string[]; text: string };

const words = (text: string): string[] => text.toLowerCase().match(/[a-z0-9£%]+/g) ?? [];

function occurrences(haystack: string, needle: string): number {
  let count = 0;
  for (let i = haystack.indexOf(needle); i >= 0; i = haystack.indexOf(needle, i + needle.length)) count++;
  return count;
}

// Every word of the query must appear somewhere in a chapter. A word in the title counts most, then in
// a heading, then each time it appears in the text. The whole query in the title adds a bonus.
// An empty query returns every chapter in its order.
export function searchGuide(index: GuideEntry[], query: string): GuideEntry[] {
  const tokens = words(query);
  if (tokens.length === 0) return index;
  const phrase = tokens.join(' ');

  const scored: { entry: GuideEntry; score: number; order: number }[] = [];
  index.forEach((entry, order) => {
    const title = entry.title.toLowerCase();
    const headings = entry.headings.join(' \n ').toLowerCase();
    const text = entry.text.toLowerCase();
    let score = title.includes(phrase) ? 20 : 0;
    for (const token of tokens) {
      const inTitle = title.includes(token);
      const inHeadings = occurrences(headings, token);
      const inText = occurrences(text, token);
      if (!inTitle && !inHeadings && !inText) return;
      score += (inTitle ? 10 : 0) + Math.min(inHeadings, 3) * 4 + Math.min(inText, 10);
    }
    scored.push({ entry, score, order });
  });

  return scored.sort((a, b) => b.score - a.score || a.order - b.order).map((s) => s.entry);
}
