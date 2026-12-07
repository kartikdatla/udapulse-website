import { readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { GUIDE_ORDER } from '../components/guide/chapters';
import { searchGuide } from '../components/guide/search';
import { buildGuideIndex, mdxText } from '../scripts/build-search-index.mjs';

const index = buildGuideIndex();

describe('guide search index', () => {
  it('has every guide chapter, in reading order', () => {
    const files = readdirSync(join(process.cwd(), 'content', 'guide')).filter((f) => f.endsWith('.mdx'));
    expect(index).toHaveLength(files.length);
    expect(index.map((e) => e.slug)).toEqual([...GUIDE_ORDER]);
  });

  it('holds plain text with the figures filled in', () => {
    for (const entry of index) {
      expect(entry.title, entry.slug).toBeTruthy();
      expect(entry.text, entry.slug).not.toMatch(/\{\{|<Fact|<Example|\]\(/);
    }
    expect(mdxText('A Band 3 course is <Fact k="contract.bandUdas.3" /> UDAs, see [bands](/uda/uda-bands/).')).toBe(
      'A Band 3 course is 12 UDAs, see bands.',
    );
  });
});

describe('searchGuide', () => {
  it('puts the Home and widgets chapter first for "widget"', () => {
    expect(searchGuide(index, 'widget')[0].slug).toBe('home-and-widgets');
  });

  it('puts shared courses first for "shared"', () => {
    expect(searchGuide(index, 'shared')[0].slug).toBe('shared-courses');
  });

  it('returns every chapter, in order, for an empty query', () => {
    expect(searchGuide(index, '')).toEqual(index);
    expect(searchGuide(index, '   ')).toEqual(index);
  });

  it('finds chapters by words in their text, and nothing for a word no chapter has', () => {
    expect(searchGuide(index, 'Siri')[0].slug).toBe('siri-and-voice');
    expect(searchGuide(index, 'backup file')[0].slug).toBe('backups-and-your-data');
    expect(searchGuide(index, 'Compass').map((e) => e.slug)).toContain('reports-and-exports');
    expect(searchGuide(index, 'xylophone')).toEqual([]);
  });

  it('needs every word of the query to match', () => {
    const both = searchGuide(index, 'widget tax');
    for (const entry of both) {
      const text = `${entry.title} ${entry.headings.join(' ')} ${entry.text}`.toLowerCase();
      expect(text).toContain('widget');
      expect(text).toContain('tax');
    }
  });
});
