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
