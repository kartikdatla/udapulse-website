import type { Metadata } from 'next';
import Link from 'next/link';
import { AppStoreButton } from '@/components/site/AppStoreButton';
import { FEATURES, featurePath, ROLES, rolePath } from '@/components/site/catalogue';
import { Chevron } from '@/components/site/Chevron';
import { getPage } from '@/lib/content';
import { breadcrumbLd, jsonLdString } from '@/lib/jsonld';
import { SITE } from '@/lib/site';

const DESCRIPTION =
  'Everything UDA Pulse does: logging, pace and targets, the monthly pay check, the tax estimate, private work, more than one practice, and reports and records.';

export const metadata: Metadata = {
  title: 'Features',
  description: DESCRIPTION,
  alternates: { canonical: '/features/' },
  openGraph: {
    title: 'UDA Pulse features',
    description: DESCRIPTION,
    url: `${SITE.url}/features/`,
    siteName: SITE.name,
    type: 'website',
    locale: 'en_GB',
  },
};

export default function FeaturesIndex() {
  const features = FEATURES.map((f) => ({ ...f, meta: getPage('feature', f.slug).meta }));
  return (
    <>
      <header className="wrap pt-6 md:pt-12">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center gap-1.5 text-[0.9375rem] text-ink2">
            <li className="inline-flex items-center gap-1.5">
              <Link href="/" className="text-ink2 no-underline hover:text-ink hover:underline">
                Home
              </Link>
              <Chevron className="h-3 w-3 text-ink2/70" />
            </li>
          </ol>
        </nav>
        <div className="mt-6 max-w-[44rem] md:mt-8">
          <h1 className="text-[clamp(2.375rem,1.75rem+2.6vw,3.75rem)] font-light leading-[1.05] tracking-[-0.032em]">
            Features
          </h1>
          <p className="mt-6 text-lead text-ink md:mt-7">
            Everything UDA Pulse does, from logging a band to checking your pay. Logging, pace, reports and the monthly pay
            check are free for everyone, and Premium, a monthly subscription, adds the rest.
          </p>
        </div>
      </header>

      <section aria-label="All features" className="wrap mt-14 md:mt-16">
        <ul className="grid gap-4 md:grid-cols-2 lg:gap-5">
          {features.map((f) => (
            <li key={f.slug}>
              <Link
                href={featurePath(f.slug)}
                className="surface group flex h-full flex-col rounded-card p-6 text-ink no-underline transition-[box-shadow,border-color] hover:border-[#cdd6e1] hover:no-underline hover:shadow-lift sm:p-7"
              >
                <span className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                  <span className="text-heading font-medium">{f.name}</span>
                  <span className={`text-sm font-medium ${f.plan === 'Premium' ? 'text-accent' : 'text-ink2'}`}>{f.plan}</span>
                </span>
                <span className="mt-3 flex-1 text-ink2">{f.meta.answer}</span>
                <span className="mt-5 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-accent group-hover:underline">
                  About {f.name.toLowerCase()}
                  <Chevron className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="roles-heading" className="wrap mt-20 md:mt-28">
        <h2 id="roles-heading" className="text-title font-normal">
          Who it is for
        </h2>
        <ul className="mt-8 flex flex-wrap gap-3">
          {ROLES.map((r) => (
            <li key={r.slug}>
              <Link
                href={rolePath(r.slug)}
                className="inline-flex h-11 items-center gap-1.5 rounded-full border border-edge bg-card px-5 font-medium text-ink no-underline shadow-card transition-colors hover:border-[#cdd6e1] hover:no-underline"
              >
                {r.name}
                <Chevron className="h-3.5 w-3.5 text-ink2" />
              </Link>
            </li>
          ))}
        </ul>
        <div className="mt-14">
          <AppStoreButton />
        </div>
      </section>

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: jsonLdString(
            breadcrumbLd([
              { name: 'Home', path: '/' },
              { name: 'Features', path: '/features/' },
            ]),
          ),
        }}
      />
    </>
  );
}
