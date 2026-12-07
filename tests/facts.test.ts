import { describe, expect, it } from 'vitest';
import { facts, money } from '../lib/facts';

describe('app facts', () => {
  it('carries the 2026/27 urgent care figures', () => {
    expect(facts.contract.urgentTotal).toBe(77.49);
    expect(facts.contract.urgentFixed).toBe(15);
    expect(facts.contract.urgentActivity).toBe(62.49);
    expect(facts.contract.urgentPer10k).toBe(11);
    expect(facts.contract.urgentRuleStart).toBe('2026-04-01');
  });

  it('carries the band UDA values', () => {
    expect(facts.contract.bandUdas['1']).toBe(1);
    expect(facts.contract.bandUdas['2a']).toBe(3);
    expect(facts.contract.bandUdas['2b']).toBe(5);
    expect(facts.contract.bandUdas['2c']).toBe(7);
    expect(facts.contract.bandUdas['3']).toBe(12);
  });

  it('carries the complex care pathways', () => {
    expect(facts.contract.pathways.map((p) => p.fee)).toEqual([293.4, 732.47, 256.21]);
    expect(facts.contract.pathways.every((p) => p.start === '2026-06-23' && p.name)).toBe(true);
  });

  it('carries the pace rules', () => {
    expect(facts.pace.tolerancePct).toBe(96);
    expect(facts.pace.lowConfidenceDays).toBe(10);
  });

  it('carries the tiers, version and privacy policy', () => {
    expect(facts.tiers.premium.length).toBe(13);
    expect(facts.tiers.free.length).toBeGreaterThan(0);
    expect(facts.app.version).toMatch(/^\d+\.\d+\.\d+$/);
    expect(facts.app.build).toMatch(/^\d+$/);
    expect(facts.privacy.lastUpdated).toMatch(/^\d{1,2} [A-Z][a-z]+ \d{4}$/);
    expect(facts.privacy.sections.length).toBe(13);
    expect(facts.privacy.sections.every((s) => s.heading && s.paragraphs.length > 0)).toBe(true);
  });

  it('carries England and Wales bank holidays', () => {
    const ew = facts.bankHolidays.filter((h) => h.regions.includes('england_wales'));
    expect(ew.some((h) => h.date === '2026-12-25')).toBe(true);
  });

  it('keeps only confirmed research rows, each with a source', () => {
    expect(facts.research.length).toBeGreaterThan(0);
    expect(facts.research.every((r) => r.value && r.source)).toBe(true);
    const text = JSON.stringify(facts.research);
    expect(text).not.toContain('35.44');
    expect(text).not.toContain('UNVERIFIED');
  });

  it('never carries the placeholder values', () => {
    const text = JSON.stringify(facts);
    expect(text).not.toContain('35.44');
    expect(text).not.toContain('UNVERIFIED');
  });

  it('formats money', () => {
    expect(money(77.49)).toBe('£77.49');
    expect(money(15)).toBe('£15');
    expect(money(293.4)).toBe('£293.40');
    expect(money(10000)).toBe('£10,000');
  });
});
