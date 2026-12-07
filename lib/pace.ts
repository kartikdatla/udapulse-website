// Copied from the app's src/engine/pace.ts by scripts/sync-from-app.mjs. Do not edit by hand.
export type ClawbackScope = 'whole_shortfall' | 'below_tolerance';

export type PaceStatus = 'not_started' | 'on_track' | 'within_tolerance' | 'clawback_risk' | 'behind';

export interface PaceInput {
  annualTarget: number;
  carriedForwardUdas: number;
  udasDone: number;
  workingDaysTotal: number;
  workingDaysElapsed: number;
  udaRatePence: number;
  tolerancePct: number;
  isFoundation: boolean;
  // Omitted means whole_shortfall.
  clawbackScope?: ClawbackScope;
}

export interface PaceResult {
  effectiveTarget: number;
  expectedByToday: number;
  // Positive is ahead of where the user should be today, negative is behind.
  aheadBehindUdas: number;
  aheadBehindDays: number;
  projectedYearEnd: number | null;
  percentOfTargetProjected: number | null;
  requiredPerDay: number | null;
  // UDAs per remaining working day to finish at or above tolerance; null when none remain.
  udasToStayAboveTolerancePerDay: number | null;
  workingDaysRemaining: number;
  toleranceUdas: number;
  status: PaceStatus;
  // The projected shortfall carried into next year; non-zero only within tolerance.
  carryForwardUdas: number;
  // Money at risk of clawback; 0 unless status is clawback_risk.
  clawbackExposurePence: number;
  // Fewer than 10 working days have elapsed: the projection is noise, and
  // callers must not alert while this is true.
  lowConfidence: boolean;
}

const LOW_CONFIDENCE_DAYS = 10;

export const STATUS_RANK: Record<PaceStatus, number> = {
  not_started: 0,
  on_track: 1,
  within_tolerance: 2,
  behind: 3,
  clawback_risk: 4,
};

export function computePace(input: PaceInput): PaceResult {
  const {
    annualTarget, carriedForwardUdas, udasDone, workingDaysTotal,
    workingDaysElapsed, udaRatePence, tolerancePct, isFoundation,
    clawbackScope = 'whole_shortfall',
  } = input;

  const effectiveTarget = annualTarget + carriedForwardUdas;
  const toleranceUdas = (effectiveTarget * tolerancePct) / 100;
  const workingDaysRemaining = Math.max(0, workingDaysTotal - workingDaysElapsed);
  const expectedByToday =
    workingDaysTotal > 0 ? (effectiveTarget * workingDaysElapsed) / workingDaysTotal : 0;
  const aheadBehindUdas = udasDone - expectedByToday;
  const aheadBehindDays =
    effectiveTarget > 0 && workingDaysTotal > 0
      ? aheadBehindUdas / (effectiveTarget / workingDaysTotal)
      : 0;
  const lowConfidence = workingDaysElapsed < LOW_CONFIDENCE_DAYS;
  const requiredPerDay =
    workingDaysRemaining > 0 ? Math.max(0, effectiveTarget - udasDone) / workingDaysRemaining : null;
  const udasToStayAboveTolerancePerDay =
    workingDaysRemaining > 0 ? Math.max(0, toleranceUdas - udasDone) / workingDaysRemaining : null;

  const base = {
    effectiveTarget,
    expectedByToday,
    aheadBehindUdas,
    aheadBehindDays,
    requiredPerDay,
    udasToStayAboveTolerancePerDay,
    workingDaysRemaining,
    toleranceUdas,
    lowConfidence,
  };

  if (workingDaysElapsed <= 0) {
    return {
      ...base,
      projectedYearEnd: null,
      percentOfTargetProjected: null,
      status: 'not_started',
      carryForwardUdas: 0,
      clawbackExposurePence: 0,
    };
  }

  // Multiply before dividing so exact paces project exactly (no float drift across a threshold).
  const projectedYearEnd = udasDone + (udasDone * workingDaysRemaining) / workingDaysElapsed;
  const percentOfTargetProjected =
    effectiveTarget > 0 ? (projectedYearEnd / effectiveTarget) * 100 : null;

  let status: PaceStatus;
  if (projectedYearEnd >= effectiveTarget) status = 'on_track';
  else if (isFoundation) status = 'behind';
  else if (projectedYearEnd >= toleranceUdas) status = 'within_tolerance';
  else status = 'clawback_risk';

  const shortfall = effectiveTarget - projectedYearEnd;
  const recovered = clawbackScope === 'below_tolerance' ? toleranceUdas - projectedYearEnd : shortfall;
  return {
    ...base,
    projectedYearEnd,
    percentOfTargetProjected,
    status,
    carryForwardUdas: status === 'within_tolerance' ? shortfall : 0,
    clawbackExposurePence: status === 'clawback_risk' ? Math.round(recovered * udaRatePence) : 0,
  };
}

export function combinePace(results: PaceResult[]): {
  effectiveTarget: number;
  udasProjected: number | null;
  clawbackExposurePence: number;
  worstStatus: PaceStatus;
} {
  let effectiveTarget = 0;
  let clawbackExposurePence = 0;
  let projected = 0;
  let anyProjection = false;
  let worstStatus: PaceStatus = 'not_started';

  for (const r of results) {
    effectiveTarget += r.effectiveTarget;
    clawbackExposurePence += r.clawbackExposurePence;
    if (r.projectedYearEnd !== null) {
      projected += r.projectedYearEnd;
      anyProjection = true;
    }
    if (STATUS_RANK[r.status] > STATUS_RANK[worstStatus]) worstStatus = r.status;
  }

  return {
    effectiveTarget,
    udasProjected: anyProjection ? projected : null,
    clawbackExposurePence,
    worstStatus,
  };
}
