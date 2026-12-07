import Link from 'next/link';
import { Calculator } from '@/components/calc/Calculator';
import { Chevron } from '@/components/site/Chevron';
import { CALCULATOR_SECTION as S } from '@/content/home';
import { SectionHeading } from './Section';

export function CalculatorSection() {
  return (
    <section aria-labelledby="calculator-heading" className="wrap mt-24 md:mt-36">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-16">
        <div className="lg:pt-4">
          <SectionHeading id="calculator-heading" heading={S.heading} intro={S.intro} />
          <p className="mt-5 text-[0.9375rem] text-ink2">{S.nations}</p>
          <p className="mt-7 text-[0.9375rem] text-ink2">{S.full.text}</p>
          <p className="mt-3">
            <Link href={S.full.href} className="link-more">
              {S.full.label}
              <Chevron />
            </Link>
          </p>
        </div>
        <Calculator compact />
      </div>
    </section>
  );
}
