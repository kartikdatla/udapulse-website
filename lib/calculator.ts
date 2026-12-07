// Reads app-facts.json directly (not lib/facts) and touches only the keys it needs, so the
// calculator's client bundle does not carry the research rows and the privacy policy.
import data from '@/content/app-facts.json';
import { computePace, type PaceResult } from '@/lib/pace';

const BANK_HOLIDAYS: { date: string; regions: string[] }[] = data.bankHolidays;
export const TOLERANCE_PCT: number = data.pace.tolerancePct;
export const LOW_CONFIDENCE_DAYS: number = data.pace.lowConfidenceDays;

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const toUtcMs = (iso: string): number => (ISO_DATE.test(iso) ? Date.parse(`${iso}T00:00:00Z`) : Number.NaN);
const isoOf = (ms: number): string => new Date(ms).toISOString().slice(0, 10);

// Working days from start to end inclusive, on the given weekdays (0 is Sunday), less bank holidays.
export function workingDaysBetween(startISO: string, endISO: string, weekdays: number[], region: 'england_wales'): number {
  const startMs = toUtcMs(startISO);
  const endMs = toUtcMs(endISO);
  if (!Number.isFinite(startMs) || !Number.isFinite(endMs) || endMs < startMs) return 0;
  const days = new Set(weekdays);
  const holidays = new Set(BANK_HOLIDAYS.filter((h) => h.regions.includes(region)).map((h) => h.date));
  let count = 0;
  for (let ms = startMs; ms <= endMs; ms += DAY_MS) {
    if (days.has(new Date(ms).getUTCDay()) && !holidays.has(isoOf(ms))) count++;
  }
  return count;
}

// The NHS contract year (1 April to 31 March) that a date falls in.
export function contractYear(todayISO: string): { start: string; end: string } {
  const year = Number(todayISO.slice(0, 4));
  const startYear = todayISO.slice(5, 10) >= '04-01' ? year : year - 1;
  return { start: `${startYear}-04-01`, end: `${startYear + 1}-03-31` };
}

export type CalcInput = {
  target: number;
  done: number;
  daysDone: number;
  daysTotal: number;
  carried?: number;
  ratePounds?: number;
};

export type CalcOutcome = { ok: true; result: PaceResult } | { ok: false; message: string };

const isNumber = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n);

export function calculate(input: CalcInput): CalcOutcome {
  const { target, done, daysDone, daysTotal, carried, ratePounds } = input;
  if (!isNumber(target) || target <= 0) return { ok: false, message: 'Enter your annual UDA target, a number above 0.' };
  if (!isNumber(done) || done < 0) return { ok: false, message: 'Enter the UDAs you have done so far, 0 or more.' };
  if (!isNumber(daysTotal) || daysTotal <= 0) {
    return { ok: false, message: 'Enter the working days in your contract year, a number above 0.' };
  }
  if (!isNumber(daysDone) || daysDone < 0) return { ok: false, message: 'Enter the working days done so far, 0 or more.' };
  if (daysDone > daysTotal) {
    return { ok: false, message: 'Working days done cannot be more than the working days in the year.' };
  }
  if (carried !== undefined && (!isNumber(carried) || carried < 0)) {
    return { ok: false, message: 'Carried-forward UDAs must be 0 or more. Leave it blank if you have none.' };
  }
  if (ratePounds !== undefined && (!isNumber(ratePounds) || ratePounds < 0)) {
    return { ok: false, message: 'Your UDA rate must be a number of pounds, 0 or more. Leave it blank if you are not sure.' };
  }

  const result = computePace({
    annualTarget: target,
    carriedForwardUdas: carried ?? 0,
    udasDone: done,
    workingDaysTotal: daysTotal,
    workingDaysElapsed: daysDone,
    udaRatePence: Math.round((ratePounds ?? 0) * 100),
    tolerancePct: TOLERANCE_PCT,
    isFoundation: false,
  });
  return { ok: true, result };
}

const QUERY_KEYS = ['target', 'done', 'daysDone', 'daysTotal', 'carried', 'ratePounds'] as const;
const NUMBER_TEXT = /^-?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;

// Only the numbers entered, in a fixed order.
export function toQuery(input: Partial<CalcInput>): string {
  const params = new URLSearchParams();
  for (const key of QUERY_KEYS) {
    const value = input[key];
    if (typeof value === 'number' && Number.isFinite(value)) params.set(key, String(value));
  }
  return params.toString();
}

export function fromQuery(q: string): Partial<CalcInput> {
  const params = new URLSearchParams(q.startsWith('?') ? q.slice(1) : q);
  const out: Partial<CalcInput> = {};
  for (const key of QUERY_KEYS) {
    const text = params.get(key)?.trim();
    if (text && NUMBER_TEXT.test(text)) {
      const value = Number(text);
      if (Number.isFinite(value)) out[key] = value;
    }
  }
  return out;
}
