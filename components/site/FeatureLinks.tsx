import Link from 'next/link';
import { getPage } from '@/lib/content';
import { FEATURES, featurePath, type FeatureSlug } from './catalogue';
import { Chevron } from './Chevron';

// In a role page's MDX: the features that matter most to that role, each with its own description.
export function FeatureLinks({ items }: { items: FeatureSlug[] }) {
  return (
    <ul className="feature-links my-8 grid gap-4 sm:grid-cols-2">
      {items.map((slug) => {
        const feature = FEATURES.find((f) => f.slug === slug);
        if (!feature) throw new Error(`No feature called "${slug}"`);
        const { meta } = getPage('feature', slug);
        return (
          <li key={slug}>
            <Link
              href={featurePath(slug)}
              className="surface group flex h-full flex-col rounded-card p-5 text-ink no-underline transition-[box-shadow,border-color] hover:border-[#cdd6e1] hover:no-underline hover:shadow-lift"
            >
              <span className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <span className="text-[1.125rem] font-semibold">{feature.name}</span>
                <span className="text-sm text-ink2">{feature.plan}</span>
              </span>
              <span className="mt-2 flex-1 text-[0.96875rem] leading-relaxed text-ink2">{meta.description}</span>
              <span className="mt-4 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-accent group-hover:underline">
                About {feature.name.toLowerCase()}
                <Chevron className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
