import { describe, expect, it } from 'vitest';
import { facts } from '../lib/facts';
import { calculate, contractYear, fromQuery, toQuery, workingDaysBetween, type CalcInput } from '../lib/calculator';

const DAY = 24 * 60 * 60 * 1000;

// Independent count: weekdays in the range minus England and Wales bank holidays on those weekdays.
function expectedWorkingDays(start: string, end: string, weekdays: number[]): number {
  const holidays = new Set(facts.bankHolidays.filter((h) => h.regions.includes('england_wales')).map((h) => h.date));
  let count = 0;
  for (let ms = Date.parse(`${start}T00:00:00Z`); ms <= Date.parse(`${end}T00:00:00Z`); ms += DAY) {
    const date = new Date(ms);
    if (weekdays.includes(date.getUTCDay()) && !holidays.has(date.toISOString().slice(0, 10))) count++;
  }
  return count;
}

const isFiniteDeep = (value: unknown): boolean => {
  if (typeof value === 'number') return Number.isFinite(value);
  if (value && typeof value === 'object') return Object.values(value).every(isFiniteDeep);
  return true;
};

describe('workingDaysBetween', () => {
  it('matches the app for the 2026/27 contract year, Monday to Friday', () => {
    const days = workingDaysBetween('2026-04-01', '2027-03-31', [1, 2, 3, 4, 5], 'england_wales');
    expect(days).toBe(expectedWorkingDays('2026-04-01', '2027-03-31', [1, 2, 3, 4, 5]));
    expect(days).toBe(251);
  });

  it('counts other patterns and is inclusive', () => {
    expect(workingDaysBetween('2026-12-07', '2026-12-07', [1], 'england_wales')).toBe(1);
    expect(workingDaysBetween('2026-12-25', '2026-12-25', [5], 'england_wales')).toBe(0);
    expect(workingDaysBetween('2026-04-01', '2027-03-31', [2, 4], 'england_wales')).toBe(
      expectedWorkingDays('2026-04-01', '2027-03-31', [2, 4]),
    );
  });

  it('returns 0 for an empty or reversed range, or bad dates', () => {
    expect(workingDaysBetween('2027-01-02', '2027-01-01', [1, 2, 3, 4, 5], 'england_wales')).toBe(0);
    expect(workingDaysBetween('2027-01-01', '2027-01-31', [], 'england_wales')).toBe(0);
    expect(workingDaysBetween('not a date', '2027-01-31', [1], 'england_wales')).toBe(0);
  });
});

describe('contractYear', () => {
  it('runs 1 April to 31 March', () => {
    expect(contractYear('2026-12-07')).toEqual({ start: '2026-04-01', end: '2027-03-31' });
    expect(contractYear('2027-02-01')).toEqual({ start: '2026-04-01', end: '2027-03-31' });
    expect(contractYear('2027-04-02')).toEqual({ start: '2027-04-01', end: '2028-03-31' });
    expect(contractYear('2027-04-01')).toEqual({ start: '2027-04-01', end: '2028-03-31' });
    expect(contractYear('2027-03-31')).toEqual({ start: '2026-04-01', end: '2027-03-31' });
  });
});

describe('calculate', () => {
  it('works out pace like the app', () => {
    const r = calculate({ target: 5600, done: 3974, daysDone: 170, daysTotal: 250 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.status).toBe('on_track');
    expect(r.result.toleranceUdas).toBeCloseTo(5600 * 0.96, 6);
    expect(isFiniteDeep(r.result)).toBe(true);
  });

  it('prices the clawback risk from the UDA rate', () => {
    const r = calculate({ target: 5000, done: 2350, daysDone: 115, daysTotal: 230, ratePounds: 12 });
    expect(r.ok && r.result.status).toBe('clawback_risk');
    expect(r.ok && r.result.clawbackExposurePence).toBe(360000);
  });

  it('adds carried-forward UDAs to the target', () => {
    const r = calculate({ target: 3000, carried: 200, done: 1400, daysDone: 65, daysTotal: 130 });
    expect(r.ok && r.result.effectiveTarget).toBe(3200);
  });

  it('says too early in the first working days', () => {
    const r = calculate({ target: 5000, done: 30, daysDone: 3, daysTotal: 230 });
    expect(r.ok && r.result.lowConfidence).toBe(true);
  });

  it('gives a plain message for impossible input', () => {
    const base: CalcInput = { target: 5600, done: 3974, daysDone: 170, daysTotal: 250 };
    const bad: CalcInput[] = [
      { ...base, target: 0 },
      { ...base, daysDone: 300 },
      { ...base, done: -1 },
      { ...base, target: Number.NaN },
      { ...base, done: Number.NaN },
      { ...base, daysDone: Number.NaN },
      { ...base, daysTotal: Number.NaN },
      { ...base, daysTotal: 0 },
      { ...base, daysDone: -5 },
      { ...base, target: Number.POSITIVE_INFINITY },
      { ...base, carried: -10 },
      { ...base, carried: Number.NaN },
      { ...base, ratePounds: -3 },
      { ...base, ratePounds: Number.NaN },
    ];
    for (const input of bad) {
      const r = calculate(input);
      expect(r.ok, JSON.stringify(input)).toBe(false);
      if (!r.ok) {
        expect(r.message.length).toBeGreaterThan(0);
        expect(r.message).not.toMatch(/NaN|Infinity|undefined/);
      }
    }
  });

  it('treats more done than the target as on track with nothing more needed', () => {
    const r = calculate({ target: 5600, done: 6000, daysDone: 170, daysTotal: 250 });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.result.status).toBe('on_track');
    expect(r.result.requiredPerDay).toBe(0);
    expect(isFiniteDeep(r.result)).toBe(true);
  });

  it('never returns NaN or Infinity on the edges', () => {
    const edges: CalcInput[] = [
      { target: 5600, done: 0, daysDone: 0, daysTotal: 250 },
      { target: 5600, done: 5000, daysDone: 250, daysTotal: 250 },
      { target: 1, done: 0, daysDone: 1, daysTotal: 1 },
    ];
    for (const input of edges) {
      const r = calculate(input);
      expect(r.ok).toBe(true);
      expect(isFiniteDeep(r)).toBe(true);
    }
  });
});

describe('shareable query', () => {
  it('round-trips a full input exactly', () => {
    const x: CalcInput = { target: 5600, done: 3974.5, daysDone: 170, daysTotal: 250, carried: 120, ratePounds: 13.75 };
    expect(fromQuery(toQuery(x))).toEqual(x);
  });

  it('round-trips an input without the optional fields', () => {
    const x: CalcInput = { target: 5600, done: 3974, daysDone: 170, daysTotal: 250 };
    expect(fromQuery(toQuery(x))).toEqual(x);
    expect(fromQuery(`?${toQuery(x)}`)).toEqual(x);
  });

  it('drops values that are not numbers', () => {
    expect(fromQuery('target=abc')).toEqual({});
    expect(fromQuery('target=abc&done=12')).toEqual({ done: 12 });
    expect(fromQuery('target=&daysTotal=1e2x&name=Kartik')).toEqual({});
  });

  it('holds only the numbers entered', () => {
    const q = toQuery({ target: 5600, done: 3974, daysDone: 170, daysTotal: 250 });
    expect(q).toBe('target=5600&done=3974&daysDone=170&daysTotal=250');
  });
});
