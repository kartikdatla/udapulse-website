import { PLANS_SECTION as S } from '@/content/home';
import { Section } from './Section';

function Check({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className={`mt-[0.3em] h-4 w-4 shrink-0 ${className}`} fill="none">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// Free and Premium, straight from the app's tiers (facts.tiers).
export function Plans() {
  return (
    <Section id="plans" heading={S.heading} intro={S.intro}>
      <div className="mt-12 grid items-start gap-5 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.18fr)] lg:gap-6">
        <div className="surface rounded-panel p-6 sm:p-9">
          <h3 className="text-heading font-medium">{S.free.title}</h3>
          <ul className="mt-6 space-y-3.5">
            {S.free.items.map((item) => (
              <li key={item} className="flex gap-3 text-[0.96875rem] leading-relaxed">
                <Check className="text-ink" />
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div className="surface rounded-panel border-accent/25 p-6 sm:p-9">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-heading font-medium">{S.premium.title}</h3>
            <span className="inline-flex h-7 items-center rounded-full bg-accent/10 px-3 text-sm font-semibold text-accent">
              {S.premium.note}
            </span>
          </div>
          <ul className="mt-6 grid gap-x-8 gap-y-4 md:grid-cols-2">
            {S.premium.items.map((item) => (
              <li key={item.title} className="flex gap-3 text-[0.96875rem] leading-relaxed">
                <Check className="text-accent" />
                <span>
                  <span className="font-semibold text-ink">{item.title}</span>
                  <span className="block text-ink2">{item.description}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <p className="mt-6 max-w-[42rem] text-[0.9375rem] text-ink2">{S.footnote}</p>
    </Section>
  );
}
