import Link from 'next/link';
import { PhoneClip } from '@/components/media/PhoneClip';
import { VoiceDemo } from '@/components/media/VoiceDemo';
import { featurePath, type FeatureSlug } from '@/components/site/catalogue';
import { Chevron } from '@/components/site/Chevron';
import { PremiumTag } from '@/components/site/PremiumTag';
import { FEATURES_SECTION as S } from '@/content/home';
import { Section } from './Section';

// A feature with the app moving beside it: open on the page, not boxed, so the phone carries it.
function Showcase({
  title,
  text,
  slug,
  link,
  media,
  flip = false,
}: {
  title: string;
  text: string;
  slug: FeatureSlug;
  link: string;
  media: React.ReactNode;
  flip?: boolean;
}) {
  return (
    <article className="grid items-center gap-10 md:grid-cols-2 md:gap-12">
      <div className={`max-w-[27rem] ${flip ? 'md:order-2 md:justify-self-start' : 'md:justify-self-end'}`}>
        <h3 className="text-heading font-medium text-ink">{title}</h3>
        <p className="mt-4 text-ink2">{text}</p>
        <Link href={featurePath(slug)} className="link-more mt-6">
          {link}
          <Chevron />
        </Link>
      </div>
      <div className={`w-[15rem] justify-self-center sm:w-[16rem] ${flip ? 'md:order-1' : ''}`}>{media}</div>
    </article>
  );
}

export function Features() {
  return (
    <Section id="features" heading={S.heading} intro={S.intro}>
      <div className="mt-14 space-y-20 md:mt-16 md:space-y-16">
        <Showcase {...S.logging} media={<VoiceDemo />} />
        <Showcase
          {...S.payCheck}
          flip
          media={<PhoneClip name={S.payCheck.clip.name} label={S.payCheck.clip.label} />}
        />
      </div>
      <ul className="mt-20 grid gap-4 sm:grid-cols-2 md:mt-24 lg:grid-cols-4 lg:gap-5">
        {S.cards.map((card) => (
          <li key={card.slug}>
            <Link
              href={featurePath(card.slug)}
              className="surface group flex h-full flex-col rounded-card p-6 text-ink no-underline transition-[box-shadow,border-color] duration-200 hover:border-[#cdd6e1] hover:no-underline hover:shadow-lift"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-[1.1875rem] font-semibold leading-snug">{card.title}</h3>
                {'premium' in card && card.premium && <PremiumTag />}
              </div>
              <p className="mt-3 flex-1 text-[0.96875rem] leading-relaxed text-ink2">{card.text}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-accent group-hover:underline">
                {card.link}
                <Chevron className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-8">
        <Link href={S.all.href} className="link-more">
          {S.all.label}
          <Chevron />
        </Link>
      </p>
    </Section>
  );
}
