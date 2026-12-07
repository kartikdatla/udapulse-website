import { WHAT_IT_IS } from '@/content/home';

// The two sentences written to be quoted, set large on their own.
export function WhatItIs() {
  return (
    <section aria-labelledby="what-heading" className="wrap mt-20 md:mt-28">
      <div className="grid gap-5 border-t border-[#cdd6e1] pt-8 md:grid-cols-[minmax(0,0.32fr)_minmax(0,0.68fr)] md:gap-10 md:pt-10">
        <h2 id="what-heading" className="text-[1.0625rem] font-semibold text-ink">
          {WHAT_IT_IS.heading}
        </h2>
        <p className="text-[clamp(1.4rem,1.05rem+1.5vw,2.125rem)] font-light leading-[1.35] tracking-[-0.018em] text-ink">
          {WHAT_IT_IS.text}
        </p>
      </div>
    </section>
  );
}
