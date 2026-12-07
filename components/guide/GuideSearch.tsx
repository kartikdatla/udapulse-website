'use client';

import Link from 'next/link';
import { useId, useMemo, useRef, useState } from 'react';
import { searchGuide, type GuideEntry } from './search';

export type GuideChapterLink = { slug: string; href: string; title: string; summary: string };

// The chapter list with a search box above it. The full list is in the static HTML; the search index
// (public/guide-index.json, written at build) is fetched the first time someone uses the box. Until it
// arrives, or if it cannot be fetched, the search looks at chapter titles and summaries only.
export function GuideSearch({ chapters }: { chapters: GuideChapterLink[] }) {
  const id = useId();
  const [query, setQuery] = useState('');
  const fallback = useMemo<GuideEntry[]>(
    () => chapters.map((c) => ({ slug: c.slug, title: c.title, headings: [], text: c.summary })),
    [chapters],
  );
  const [index, setIndex] = useState<GuideEntry[]>(fallback);
  const requested = useRef(false);

  const loadIndex = () => {
    if (requested.current) return;
    requested.current = true;
    fetch('/guide-index.json')
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(String(response.status)))))
      .then((entries: GuideEntry[]) => {
        if (Array.isArray(entries) && entries.length) setIndex(entries);
      })
      .catch(() => {
        requested.current = false;
      });
  };

  const bySlug = useMemo(() => new Map(chapters.map((c) => [c.slug, c])), [chapters]);
  const searching = query.trim().length > 0;
  const results = searching
    ? searchGuide(index, query)
        .map((entry) => bySlug.get(entry.slug))
        .filter((c): c is GuideChapterLink => Boolean(c))
    : chapters;

  return (
    <div>
      <label htmlFor={`${id}-q`} className="block font-medium">
        Search the guide
      </label>
      <input
        id={`${id}-q`}
        type="search"
        value={query}
        onFocus={loadIndex}
        onChange={(e) => {
          loadIndex();
          setQuery(e.target.value);
        }}
        placeholder="For example: widget, shared, tax"
        autoComplete="off"
        aria-describedby={`${id}-count`}
        className="mt-1.5 w-full rounded-xl border border-edge bg-card px-3 py-2.5 text-ink"
      />
      <p id={`${id}-count`} aria-live="polite" className="mt-2 text-sm text-ink2">
        {searching
          ? results.length === 0
            ? `No chapter matches "${query.trim()}". Try another word.`
            : `${results.length} ${results.length === 1 ? 'chapter matches' : 'chapters match'} "${query.trim()}".`
          : `${chapters.length} chapters.`}
      </p>
      <ol className="mt-4 grid gap-3 sm:grid-cols-2">
        {results.map((chapter) => (
          <li key={chapter.slug}>
            <Link
              href={chapter.href}
              className="block h-full rounded-2xl border border-edge bg-card p-5 no-underline hover:border-accent"
            >
              <span className="block font-semibold text-ink">{chapter.title}</span>
              <span className="mt-1 block text-sm leading-relaxed text-ink2">{chapter.summary}</span>
            </Link>
          </li>
        ))}
      </ol>
    </div>
  );
}
