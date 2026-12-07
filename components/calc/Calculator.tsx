'use client';

import { useEffect, useId, useMemo, useState } from 'react';
import {
  calculate,
  contractYear,
  fromQuery,
  LOW_CONFIDENCE_DAYS,
  toQuery,
  TOLERANCE_PCT,
  workingDaysBetween,
  type CalcInput,
} from '@/lib/calculator';
import { formatDate } from '@/lib/format';
import type { PaceResult } from '@/lib/pace';
import { SITE } from '@/lib/site';

const WEEKDAYS = [
  { day: 1, name: 'Monday' },
  { day: 2, name: 'Tuesday' },
  { day: 3, name: 'Wednesday' },
  { day: 4, name: 'Thursday' },
  { day: 5, name: 'Friday' },
  { day: 6, name: 'Saturday' },
  { day: 0, name: 'Sunday' },
];

const INPUT =
  'mt-2 h-12 w-full rounded-xl border border-edge bg-[#f6f8fb] px-4 text-[1.0625rem] tabular-nums text-ink transition-colors placeholder:text-ink2/60 hover:border-[#cfd5dc] focus:border-accent focus:bg-white';

// The app's segmented pills ("Quick | Detailed"): the chosen one is white on the grey track.
const SEGMENT =
  'block rounded-full px-4 py-2 text-[0.9375rem] font-medium text-ink2 transition-colors hover:text-ink peer-checked:bg-white peer-checked:text-ink peer-checked:shadow-[0_1px_3px_rgba(20,22,26,0.12)] peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-1 peer-focus-visible:outline-accent';

// Wording from the app (src/utils/contractTerms.ts, CLAWBACK_FORECAST_NOTE).
const FORECAST_NOTE =
  'Forecast if your current pace continues to the end of your contract year. Not a demand or advice. Your agreement and year-end figures decide.';

type Fields = { target: string; done: string; daysDone: string; daysTotal: string; carried: string; ratePounds: string };
const EMPTY: Fields = { target: '', done: '', daysDone: '', daysTotal: '', carried: '', ratePounds: '' };

const toNumber = (text: string): number | undefined => (text.trim() === '' ? undefined : Number(text));

const pad = (n: number) => String(n).padStart(2, '0');
const localToday = () => {
  const now = new Date();
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const decimal = (n: number, digits = 1) => n.toLocaleString('en-GB', { maximumFractionDigits: digits });
const floorPct = (n: number) => decimal(Math.floor(n * 10) / 10);
const pounds = (n: number) => `£${n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function statusSentence(r: PaceResult): string {
  const pct = r.percentOfTargetProjected === null ? null : floorPct(r.percentOfTargetProjected);
  switch (r.status) {
    case 'not_started':
      return 'No working days done yet, so there is no pace to project.';
    case 'on_track':
      return 'On track: at this pace you will reach your target.';
    case 'within_tolerance':
      return `Within tolerance: at this pace you will finish at ${pct}% of your target, above the ${TOLERANCE_PCT}% tolerance. Depending on your agreement, the shortfall may be carried into next year's target.`;
    case 'clawback_risk':
      return `Clawback risk: at this pace you will finish at ${pct}% of your target, below the ${TOLERANCE_PCT}% tolerance.`;
    case 'behind':
      return 'Behind: at this pace you will finish below your target.';
  }
}

function Field({
  id,
  label,
  hint,
  value,
  onChange,
}: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <div>
      <label htmlFor={id} className="block text-[0.9375rem] font-medium text-ink">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="decimal"
        min={0}
        step="any"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={INPUT}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-2 text-sm leading-snug text-ink2">
          {hint}
        </p>
      )}
    </div>
  );
}

// The UDA calculator: the app's pace rules (lib/pace.ts) on numbers typed in or worked out from dates.
// The numbers go in the page's query string, so the result can be shared; nothing else is kept.
export function Calculator({ compact = false }: { compact?: boolean }) {
  const id = useId();
  const [fields, setFields] = useState<Fields>(EMPTY);
  const [ready, setReady] = useState(false);
  const [fromDates, setFromDates] = useState(false);
  const [today, setToday] = useState<string | null>(null);
  const [start, setStart] = useState('');
  const [weekdays, setWeekdays] = useState<number[]>([1, 2, 3, 4, 5]);

  // A shared link fills the form.
  useEffect(() => {
    const q = fromQuery(window.location.search);
    setFields((f) => {
      const next = { ...f };
      for (const [key, value] of Object.entries(q)) next[key as keyof Fields] = String(value);
      return next;
    });
    setReady(true);
  }, []);

  const set = (key: keyof Fields) => (value: string) => setFields((f) => ({ ...f, [key]: value }));

  const toggleDates = (on: boolean) => {
    setFromDates(on);
    if (on && !today) {
      const now = localToday();
      setToday(now);
      setStart(contractYear(now).start);
    }
  };

  const year = today ? contractYear(today) : null;
  const dates = useMemo(() => {
    if (!fromDates || !today || !year) return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(start) || start < year.start || start > year.end) {
      return { error: `Choose a start date from ${formatDate(year.start)} to ${formatDate(year.end)}.` };
    }
    const last = today < year.end ? today : year.end;
    return {
      daysDone: start > last ? 0 : workingDaysBetween(start, last, weekdays, 'england_wales'),
      daysTotal: workingDaysBetween(start, year.end, weekdays, 'england_wales'),
    };
  }, [fromDates, today, year, start, weekdays]);

  const input: Partial<CalcInput> = {
    target: toNumber(fields.target),
    done: toNumber(fields.done),
    daysDone: dates ? (dates.error ? undefined : dates.daysDone) : toNumber(fields.daysDone),
    daysTotal: dates ? (dates.error ? undefined : dates.daysTotal) : toNumber(fields.daysTotal),
    ...(compact ? {} : { carried: toNumber(fields.carried), ratePounds: toNumber(fields.ratePounds) }),
  };
  if (input.carried === undefined) delete input.carried;
  if (input.ratePounds === undefined) delete input.ratePounds;

  const query = toQuery(input);
  useEffect(() => {
    if (!ready) return;
    const url = `${window.location.pathname}${query ? `?${query}` : ''}${window.location.hash}`;
    window.history.replaceState(window.history.state, '', url);
  }, [ready, query]);

  const complete =
    input.target !== undefined && input.done !== undefined && input.daysDone !== undefined && input.daysTotal !== undefined;
  const outcome = complete ? calculate(input as CalcInput) : null;

  return (
    <div className="rounded-panel border border-edge bg-card p-5 shadow-lift sm:p-8">
      {!compact && (
        <p className="mb-6 text-sm text-ink2">
          For England&apos;s 2026/27 NHS dental contract. Wales used UDAs until 31 March 2026; Scotland and Northern
          Ireland never did.
        </p>
      )}
      <div className="grid grid-cols-2 gap-4 sm:gap-5">
        <Field id={`${id}-target`} label="Annual UDA target" value={fields.target} onChange={set('target')} />
        <Field id={`${id}-done`} label="UDAs done so far" value={fields.done} onChange={set('done')} />
      </div>

      <fieldset className="mt-7">
        <legend className="text-[0.9375rem] font-medium text-ink">Working days</legend>
        <div className="mt-2 inline-flex rounded-full bg-bg1 p-1">
          <label className="relative cursor-pointer">
            <input
              type="radio"
              name={`${id}-mode`}
              checked={!fromDates}
              onChange={() => toggleDates(false)}
              className="peer sr-only"
            />
            <span className={SEGMENT}>Type them in</span>
          </label>
          <label className="relative cursor-pointer">
            <input
              id={`${id}-dates`}
              type="radio"
              name={`${id}-mode`}
              checked={fromDates}
              onChange={() => toggleDates(true)}
              className="peer sr-only"
            />
            <span className={SEGMENT}>Work it out from dates</span>
          </label>
        </div>
      </fieldset>

      {fromDates && year ? (
        <div className="mt-5 space-y-6">
          <div>
            <label htmlFor={`${id}-start`} className="block text-[0.9375rem] font-medium text-ink">
              Start date
            </label>
            <input
              id={`${id}-start`}
              type="date"
              value={start}
              min={year.start}
              max={year.end}
              onChange={(e) => setStart(e.target.value)}
              aria-describedby={`${id}-start-hint`}
              className={`${INPUT} sm:max-w-[16rem]`}
            />
            <p id={`${id}-start-hint`} className="mt-2 text-sm leading-snug text-ink2">
              1 April, or the day you started this contract year.
            </p>
          </div>
          <fieldset>
            <legend className="text-[0.9375rem] font-medium text-ink">Days you work</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {WEEKDAYS.map(({ day, name }) => (
                <label key={day} className="relative cursor-pointer">
                  <input
                    type="checkbox"
                    aria-label={name}
                    checked={weekdays.includes(day)}
                    onChange={(e) =>
                      setWeekdays((days) => (e.target.checked ? [...days, day] : days.filter((d) => d !== day)))
                    }
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    className="flex h-11 w-12 items-center justify-center rounded-xl border border-edge bg-[#f6f8fb] text-[0.9375rem] font-medium text-ink2 transition-colors hover:border-[#cfd5dc] peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"
                  >
                    {name.slice(0, 3)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <p className="text-sm text-ink2">
            {dates && 'error' in dates
              ? dates.error
              : dates &&
                `${dates.daysDone} of ${dates.daysTotal} working days done, to ${formatDate(year.end)}, with England and Wales bank holidays taken off.`}
          </p>
        </div>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Field
            id={`${id}-days-done`}
            label="Working days done so far"
            value={fields.daysDone}
            onChange={set('daysDone')}
          />
          <Field
            id={`${id}-days-total`}
            label="Working days in the contract year"
            hint="1 April to 31 March, less your holidays and bank holidays."
            value={fields.daysTotal}
            onChange={set('daysTotal')}
          />
        </div>
      )}

      {!compact && (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          <Field
            id={`${id}-carried`}
            label="UDAs carried forward (optional)"
            hint="Only if your practice told you that you started this year with extra UDAs from last year."
            value={fields.carried}
            onChange={set('carried')}
          />
          <Field
            id={`${id}-rate`}
            label="Your UDA rate in pounds (optional)"
            hint="Your pay per UDA, from your agreement with the practice."
            value={fields.ratePounds}
            onChange={set('ratePounds')}
          />
        </div>
      )}

      <div role="status" data-example className="mt-8 rounded-card border border-edge bg-[#f3f6fa] p-5 sm:p-6">
        <Result outcome={outcome} rate={input.ratePounds} />
      </div>
    </div>
  );
}

function Result({ outcome, rate }: { outcome: ReturnType<typeof calculate> | null; rate?: number }) {
  if (!outcome) {
    return <p className="text-ink2">Enter your target, the UDAs you have done and your working days to see your pace.</p>;
  }
  if (!outcome.ok) return <p className="font-medium text-behind">{outcome.message}</p>;

  const r = outcome.result;
  const early = r.status !== 'not_started' && r.lowConfidence;
  const atRisk = !early && r.status === 'clawback_risk' && rate !== undefined && rate > 0 && r.clawbackExposurePence > 0;
  const tone = early ? '' : r.status === 'on_track' ? 'text-ahead' : r.status === 'not_started' ? '' : 'text-behind';
  const dot = early || r.status === 'not_started' ? 'bg-ink2' : r.status === 'on_track' ? 'bg-ahead' : 'bg-behind';

  return (
    <div className="space-y-4">
      <dl className="grid grid-cols-2 gap-4">
        <div>
          <dt className="text-sm text-ink2">UDAs a day needed</dt>
          <dd
            className={`mt-1 font-light tabular-nums ${r.requiredPerDay === null ? 'text-xl leading-tight' : 'text-[2.25rem] leading-none tracking-[-0.03em]'}`}
          >
            {r.requiredPerDay === null ? 'No working days left' : decimal(r.requiredPerDay)}
          </dd>
        </div>
        {!early && r.projectedYearEnd !== null && (
          <div>
            <dt className="text-sm text-ink2">Projected year end</dt>
            <dd className="mt-1 text-[2.25rem] font-light leading-none tracking-[-0.03em] tabular-nums">
              {decimal(Math.round(r.projectedYearEnd), 0)}
              <span className="mt-1.5 block text-sm font-normal tracking-normal text-ink2">
                of {decimal(r.effectiveTarget)} UDAs
              </span>
            </dd>
          </div>
        )}
      </dl>
      <p className={`flex gap-2.5 font-medium ${tone}`}>
        <span aria-hidden="true" className={`mt-[0.55em] h-2 w-2 shrink-0 rounded-full ${dot}`} />
        <span>
          {early ? `Too early to tell: fewer than ${LOW_CONFIDENCE_DAYS} working days so far.` : statusSentence(r)}
        </span>
      </p>
      {atRisk && (
        <>
          <p>
            If the year ended at this pace, potential clawback is about {pounds(r.clawbackExposurePence / 100)} at{' '}
            {pounds(rate)} a UDA.
          </p>
          <p className="text-sm text-ink2">{FORECAST_NOTE}</p>
        </>
      )}
      <p className="border-t border-edge pt-4 text-sm">
        <a href={SITE.appStoreUrl} rel="noopener noreferrer" className="font-medium">
          UDA Pulse does this every day from what you log.
        </a>
      </p>
    </div>
  );
}
