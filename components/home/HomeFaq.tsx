import Link from 'next/link';
import { Chevron } from '@/components/site/Chevron';
import { FAQ_SECTION as S } from '@/content/home';
import { Section } from './Section';

// Every question and answer is in the HTML and matches the FAQPage JSON-LD word for word.
export function HomeFaq() {
  return (
    <Section id="faq" heading={S.heading} intro={S.intro}>
      <dl className="mt-12 grid gap-x-14 md:grid-cols-2">
        {S.items.map((item) => (
          <div key={item.q} className="border-t border-[#cdd6e1] py-7">
            <dt className="text-[1.1875rem] font-semibold leading-snug text-ink">{item.q}</dt>
            <dd className="mt-3 text-ink2">
              <p>{item.a}</p>
              <p className="mt-4">
                <Link href={item.link.href} className="link-more text-[0.9375rem]">
                  {item.link.label}
                  <Chevron />
                </Link>
              </p>
            </dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
