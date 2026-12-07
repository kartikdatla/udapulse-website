import { computePace, combinePace, PaceInput } from '../lib/pace';

const A: PaceInput = {
  annualTarget: 5000, carriedForwardUdas: 0, udasDone: 2500,
  workingDaysTotal: 230, workingDaysElapsed: 115,
  udaRatePence: 1200, tolerancePct: 96, isFoundation: false,
};
const B: PaceInput = { ...A, udasDone: 2350 };

describe('engine pace golden cases', () => {
  test('A on pace', () => {
    const r = computePace(A);
    expect(r.projectedYearEnd).toBeCloseTo(5000, 2);
    expect(r.status).toBe('on_track');
    expect(r.aheadBehindUdas).toBeCloseTo(0, 2);
    expect(r.aheadBehindDays).toBeCloseTo(0, 2);
    expect(r.clawbackExposurePence).toBe(0);
    expect(r.requiredPerDay).toBeCloseTo(21.74, 2);
  });
  test('B behind', () => {
    const r = computePace(B);
    expect(r.projectedYearEnd).toBeCloseTo(4700, 2);
    expect(r.status).toBe('clawback_risk');
    expect(r.aheadBehindUdas).toBeCloseTo(-150, 2);
    expect(r.clawbackExposurePence).toBe(360000);
  });
  test('C inside tolerance', () => {
    const r = computePace({ ...A, udasDone: 2425 });
    expect(r.projectedYearEnd).toBeCloseTo(4850, 2);
    expect(r.status).toBe('within_tolerance');
    expect(r.carryForwardUdas).toBeCloseTo(150, 2);
    expect(r.clawbackExposurePence).toBe(0);
  });
  test('D joined mid-year with carry-over', () => {
    const r = computePace({
      ...A, annualTarget: 3000, carriedForwardUdas: 200, udasDone: 1400,
      workingDaysTotal: 130, workingDaysElapsed: 65,
    });
    expect(r.effectiveTarget).toBe(3200);
    expect(r.expectedByToday).toBeCloseTo(1600, 2);
    expect(r.aheadBehindUdas).toBeCloseTo(-200, 2);
    expect(r.projectedYearEnd).toBeCloseTo(2800, 2);
    expect(r.toleranceUdas).toBeCloseTo(3072, 2);
    expect(r.status).toBe('clawback_risk');
    expect(r.clawbackExposurePence).toBe(480000);
  });
  test('E foundation dentist', () => {
    const r = computePace({
      ...A, annualTarget: 1875, udasDone: 800, udaRatePence: 0,
      workingDaysTotal: 200, workingDaysElapsed: 100, isFoundation: true,
    });
    expect(r.projectedYearEnd).toBeCloseTo(1600, 2);
    expect(r.status).toBe('behind');
    expect(r.clawbackExposurePence).toBe(0);
  });
  test('foundation exposure is 0 regardless of rate', () => {
    const r = computePace({ ...B, isFoundation: true });
    expect(r.status).toBe('behind');
    expect(r.clawbackExposurePence).toBe(0);
    expect(r.carryForwardUdas).toBe(0);
  });
  test('F stricter agreement', () => {
    const r = computePace({ ...A, udasDone: 2425, tolerancePct: 100 });
    expect(r.projectedYearEnd).toBeCloseTo(4850, 2);
    expect(r.status).toBe('clawback_risk');
    expect(r.clawbackExposurePence).toBe(180000);
  });
});

describe('engine pace clawback scope', () => {
  test('B with below_tolerance recovers only the part under tolerance', () => {
    const r = computePace({ ...B, clawbackScope: 'below_tolerance' });
    expect(r.status).toBe('clawback_risk');
    expect(r.clawbackExposurePence).toBe(120000);
  });
  test('F with below_tolerance', () => {
    const r = computePace({ ...A, udasDone: 2425, tolerancePct: 100, clawbackScope: 'below_tolerance' });
    expect(r.status).toBe('clawback_risk');
    expect(r.clawbackExposurePence).toBe(180000);
  });
  test('whole_shortfall is the default and matches golden B', () => {
    expect(computePace({ ...B, clawbackScope: 'whole_shortfall' })).toEqual(computePace(B));
  });
  test('H one UDA under tolerance', () => {
    const r = computePace({ ...A, udasDone: 2399, clawbackScope: 'whole_shortfall' });
    expect(r.status).toBe('clawback_risk');
    expect(r.clawbackExposurePence).toBe(242400);
    expect(r.udasToStayAboveTolerancePerDay).toBeCloseTo(20.88, 2);
  });
  test('H exactly at tolerance', () => {
    const r = computePace({ ...A, udasDone: 2400 });
    expect(r.status).toBe('within_tolerance');
    expect(r.carryForwardUdas).toBeCloseTo(200, 2);
    expect(r.clawbackExposurePence).toBe(0);
  });
  test('udasToStayAboveTolerancePerDay is 0 past tolerance and null with no days left', () => {
    expect(computePace({ ...A, udasDone: 4900 }).udasToStayAboveTolerancePerDay).toBe(0);
    expect(computePace({ ...A, workingDaysElapsed: 230, udasDone: 4700 }).udasToStayAboveTolerancePerDay).toBeNull();
  });
});

describe('engine pace edge cases', () => {
  test('no days elapsed', () => {
    const r = computePace({ ...A, workingDaysElapsed: 0, udasDone: 0 });
    expect(r.status).toBe('not_started'); expect(r.projectedYearEnd).toBeNull(); expect(r.clawbackExposurePence).toBe(0);
  });
  test('last day: no remaining days', () => {
    const r = computePace({ ...A, workingDaysElapsed: 230, udasDone: 4700 });
    expect(r.workingDaysRemaining).toBe(0); expect(r.requiredPerDay).toBeNull();
    expect(r.projectedYearEnd).toBe(4700); expect(r.status).toBe('clawback_risk');
  });
  test('zero total days never produces NaN', () => {
    const r = computePace({ ...A, workingDaysTotal: 0, workingDaysElapsed: 0 });
    expect(Object.values(r).every(v => typeof v !== 'number' || Number.isFinite(v))).toBe(true);
  });
  test('zero total days with elapsed days never produces NaN', () => {
    const r = computePace({ ...A, workingDaysTotal: 0, workingDaysElapsed: 5 });
    expect(Object.values(r).every(v => typeof v !== 'number' || Number.isFinite(v))).toBe(true);
    expect(r.aheadBehindDays).toBe(0);
  });
  test('one day of data is low confidence', () => {
    expect(computePace({ ...A, workingDaysElapsed: 1, udasDone: 3 }).lowConfidence).toBe(true);
    expect(computePace(A).lowConfidence).toBe(false);
  });
  test('zero target', () => {
    const r = computePace({ ...A, annualTarget: 0 });
    expect(r.status).toBe('on_track'); expect(r.clawbackExposurePence).toBe(0);
    expect(r.percentOfTargetProjected).toBeNull();
    expect(r.aheadBehindDays).toBe(0);
  });
  test('percentOfTargetProjected', () => {
    expect(computePace(B).percentOfTargetProjected).toBeCloseTo(94, 2);
  });
  test('combine never nets surplus against shortfall', () => {
    const c = combinePace([computePace(B), computePace({ ...A, udasDone: 3000 })]);
    expect(c.clawbackExposurePence).toBe(360000); expect(c.worstStatus).toBe('clawback_risk');
    expect(c.effectiveTarget).toBe(10000);
    expect(c.udasProjected).toBeCloseTo(4700 + 6000, 2);
  });
  test('combine with null projections', () => {
    const ns = computePace({ ...A, workingDaysElapsed: 0, udasDone: 0 });
    expect(combinePace([ns]).udasProjected).toBeNull();
    expect(combinePace([ns]).worstStatus).toBe('not_started');
    expect(combinePace([ns, computePace(A)]).udasProjected).toBeCloseTo(5000, 2);
    expect(combinePace([]).worstStatus).toBe('not_started');
  });
  test('combine worst status ranking', () => {
    const behind = computePace({ ...B, isFoundation: true });
    const within = computePace({ ...A, udasDone: 2425 });
    expect(combinePace([computePace(A), within]).worstStatus).toBe('within_tolerance');
    expect(combinePace([within, behind]).worstStatus).toBe('behind');
    expect(combinePace([behind, computePace(B)]).worstStatus).toBe('clawback_risk');
  });
});
