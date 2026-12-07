import data from '@/content/app-facts.json';

export type BankHolidayRegion = 'england_wales' | 'scotland' | 'northern_ireland';

export interface ResearchRow {
  section: string;
  item: string;
  value: string;
  year: string;
  source: string;
  sourceUrl: string | null;
}

export interface AppFacts {
  syncedAt: string;
  app: { version: string; build: string };
  contract: {
    urgentTotal: number;
    urgentFixed: number;
    urgentActivity: number;
    urgentPer10k: number;
    urgentRuleStart: string;
    // The urgent UDA value up to 31 March 2026 only.
    urgentUdasBefore2026: number;
    dentureRepairStart: string;
    bandUdas: Record<string, number>;
    udas2026: Record<string, number>;
    pathways: { id: string; name: string; fee: number; start: string }[];
  };
  pace: { tolerancePct: number; lowConfidenceDays: number };
  bankHolidays: { name: string; date: string; regions: BankHolidayRegion[] }[];
  tiers: { free: string[]; premium: { title: string; description: string }[] };
  privacy: {
    lastUpdated: string;
    effectiveDate: string;
    intro: string[];
    // Paragraph text keeps the app's line breaks ("\n"), bullets ("• ") and bold labels ("**Label.**").
    sections: { heading: string; paragraphs: string[] }[];
  };
  research: ResearchRow[];
}

export const facts = data as AppFacts;

export function money(n: number): string {
  const pence = !Number.isInteger(n);
  return `£${n.toLocaleString('en-GB', { minimumFractionDigits: pence ? 2 : 0, maximumFractionDigits: 2 })}`;
}

// "2026-04-01" -> "1 April 2026"
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export type FactFormat = 'money' | 'number' | 'date' | 'text';

const MONEY_KEYS = /^contract\.(urgentTotal|urgentFixed|urgentActivity|pathways\.[^.]+\.fee)$/;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

// A value by dotted key. In an array, a segment is an index or an element's id:
// "contract.pathways.pathway_caries.fee". Throws when the key does not exist, so a typo fails the build.
export function getFact(key: string): unknown {
  let value: unknown = facts;
  for (const part of key.split('.')) {
    if (Array.isArray(value)) {
      value = /^\d+$/.test(part) ? value[Number(part)] : value.find((item) => item && item.id === part);
    } else if (value && typeof value === 'object' && part in value) {
      value = (value as Record<string, unknown>)[part];
    } else {
      value = undefined;
    }
    if (value === undefined) throw new Error(`No app fact called "${key}"`);
  }
  return value;
}

// A fact as page text. Contract money figures read as money, ISO dates as "1 April 2026".
export function fact(key: string, format?: FactFormat): string {
  const value = getFact(key);
  const as = format ?? (MONEY_KEYS.test(key) ? 'money' : typeof value === 'number' ? 'number' : ISO_DATE.test(String(value)) ? 'date' : 'text');
  if (as === 'money') {
    if (typeof value !== 'number') throw new Error(`App fact "${key}" is not a number`);
    return money(value);
  }
  if (as === 'number') {
    if (typeof value !== 'number') throw new Error(`App fact "${key}" is not a number`);
    return value.toLocaleString('en-GB', { maximumFractionDigits: 2 });
  }
  if (typeof value !== 'string' && typeof value !== 'number') throw new Error(`App fact "${key}" is not a single value`);
  return as === 'date' ? formatDate(String(value)) : String(value);
}

// Fills "{{contract.urgentTotal}}" or "{{contract.urgentTotal|money}}" in frontmatter text.
export function resolveFactTokens(text: string): string {
  return text.replace(/\{\{\s*([\w.]+)\s*(?:\|\s*(money|number|date|text)\s*)?\}\}/g, (_, key: string, format?: FactFormat) =>
    fact(key, format),
  );
}
