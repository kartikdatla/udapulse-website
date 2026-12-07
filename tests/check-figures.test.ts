import { describe, expect, it } from 'vitest';
import { checkFigures } from '../scripts/check-figures.mjs';

type Problem = { figure: string; context: string };
const check = (html: string) => checkFigures(html) as Problem[];

describe('checkFigures', () => {
  it('accepts figures from app-facts', () => {
    expect(check('<p>The urgent care fee is £77.49.</p><p>You owe 11 per £10,000 of contract value.</p>')).toEqual([]);
  });

  it('flags a superseded figure', () => {
    const problems = check('<p>The fee is £75 per urgent course.</p>');
    expect(problems).toHaveLength(1);
    expect(problems[0].figure).toBe('£75');
    expect(problems[0].context).toContain('per urgent course');
  });

  it('flags the placeholder nominal UDA value', () => {
    expect(check('<p>A UDA is worth £35.44.</p>')).toHaveLength(1);
  });

  it('ignores worked examples', () => {
    expect(check('<div data-example><p>A crown at <strong>£650</strong></p></div>')).toEqual([]);
    expect(check('<div data-example="true"><p>£650</p></div><p>£650</p>')).toHaveLength(1);
  });

  it('reads encoded pound signs and JSON-LD, and skips other scripts', () => {
    expect(check('<p>&pound;75</p>')).toHaveLength(1);
    expect(check('<script type="application/ld+json">{"text":"£75"}</script>')).toHaveLength(1);
    expect(check('<script>self.__next_f.push([1,"£650"])</script>')).toEqual([]);
  });

  it('checks meta descriptions', () => {
    expect(check('<meta name="description" content="Urgent care is £75"/>')).toHaveLength(1);
  });
});
