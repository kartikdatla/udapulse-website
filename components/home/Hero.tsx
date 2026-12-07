import { PhoneClip } from '@/components/media/PhoneClip';
import { AppStoreButton } from '@/components/site/AppStoreButton';
import { HERO } from '@/content/home';
import { HeroRings } from './HeroRings';

function Tick() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-4 w-4 shrink-0 text-ahead" fill="none">
      <path d="M3.5 8.5 6.5 11.5 12.5 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Hero() {
  return (
    <section aria-labelledby="hero-heading" className="overflow-hidden">
      <div className="wrap grid items-center gap-14 pb-10 pt-8 md:pt-14 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-10 lg:pb-16 lg:pt-16">
        <div className="max-w-[36rem]">
          <h1 id="hero-heading" className="text-display font-light text-ink">
            {HERO.h1}
          </h1>
          <p className="mt-6 text-lead text-ink2 md:mt-7">{HERO.subhead}</p>
          <div className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
            <AppStoreButton />
            <ul className="flex gap-5 text-[0.9375rem] font-medium text-ink2">
              {HERO.notes.map((note) => (
                <li key={note} className="inline-flex items-center gap-1.5 whitespace-nowrap">
                  <Tick />
                  {note}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="relative mx-auto w-[15.5rem] pb-4 sm:w-[17rem] lg:w-[18.5rem]">
          <HeroRings className="pointer-events-none absolute left-1/2 top-[45%] w-[205%] max-w-none -translate-x-1/2 -translate-y-1/2" />
          <PhoneClip name={HERO.clip.name} label={HERO.clip.label} priority className="relative" />
        </div>
      </div>
    </section>
  );
}
