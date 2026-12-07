import Link from 'next/link';
import { Byline } from '@/components/page/Byline';
import { resolveRef, type PageKind, type PageMeta } from '@/lib/content';
import { formatDate } from '@/lib/facts';
import { jsonLdFor, jsonLdString } from '@/lib/jsonld';
import { AppStoreButton } from './AppStoreButton';
import { Chevron } from './Chevron';

const KIND_LABEL: Record<PageKind, string> = {
  answer: 'UDA answer',
  guide: 'Guide',
  feature: 'Feature',
  role: 'Who it is for',
  core: 'UDA Pulse',
};

type Props = {
  meta: PageMeta;
  path: string;
  // The pages above this one, shown above the H1 (the BreadcrumbList JSON-LD says the same).
  crumbs: { name: string; href: string }[];
  // A clip beside the H1.
  media?: React.ReactNode;
  children?: React.ReactNode;
};

// Feature and role pages: the H1 and the answer first, then the body, a short FAQ, related pages,
// the byline and the date it was last checked.
export function ProductLayout({ meta, path, crumbs, media, children }: Props) {
  const related = meta.related.map((ref) => {
    const page = resolveRef(ref);
    if (!page) throw new Error(`Related link "${ref}" is not a page`);
    return { href: page.path, label: page.meta.h1, kind: KIND_LABEL[page.kind] };
  });
  const ld = jsonLdFor(meta, path);
  // Without a clip beside the H1 the page is one reading column, centred.
  const wrap = media ? 'wrap' : 'wrap max-w-[50rem]';

  return (
    <article>
      <header>
        <div className={`${wrap} pt-6 md:pt-12`}>
          <nav aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-1.5 text-[0.9375rem] text-ink2">
              {crumbs.map((crumb) => (
                <li key={crumb.href} className="inline-flex items-center gap-1.5">
                  <Link href={crumb.href} className="text-ink2 no-underline hover:text-ink hover:underline">
                    {crumb.name}
                  </Link>
                  <Chevron className="h-3 w-3 text-ink2/70" />
                </li>
              ))}
            </ol>
          </nav>
          <div
            className={`mt-6 grid items-center gap-12 md:mt-8 ${media ? 'lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] lg:gap-10' : ''}`}
          >
            <div className="max-w-[44rem]">
              <h1 className="text-[clamp(2.375rem,1.75rem+2.6vw,3.75rem)] font-light leading-[1.05] tracking-[-0.032em] text-ink">
                {meta.h1}
              </h1>
              <p className="mt-6 text-lead text-ink md:mt-7">{meta.answer}</p>
              <div className="mt-8">
                <AppStoreButton size="md" />
              </div>
            </div>
            {media && <div className="mx-auto w-[15rem] sm:w-[16rem]">{media}</div>}
          </div>
        </div>
      </header>

      {children && (
        <div className={`${wrap} mt-16 md:mt-24`}>
          <div className="prose-page">{children}</div>
        </div>
      )}

      {meta.faq.length > 0 && (
        <section aria-labelledby="faq-heading" className={`${wrap} mt-20 md:mt-28`}>
          <h2 id="faq-heading" className="text-[clamp(1.75rem,1.4rem+1.4vw,2.375rem)] font-normal leading-tight tracking-[-0.024em]">
            Common questions
          </h2>
          <dl className="mt-8 max-w-[48rem]">
            {meta.faq.map((item) => (
              <div key={item.q} className="border-t border-[#cdd6e1] py-6">
                <dt className="text-[1.1875rem] font-semibold leading-snug text-ink">{item.q}</dt>
                <dd className="mt-2.5 text-ink2">{item.a}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {related.length > 0 && (
        <nav aria-labelledby="related-heading" className={`${wrap} mt-16 md:mt-20`}>
          <h2 id="related-heading" className="text-heading font-medium">
            Related
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {related.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="surface group flex h-full flex-col rounded-card p-5 text-ink no-underline transition-[box-shadow,border-color] hover:border-[#cdd6e1] hover:no-underline hover:shadow-lift"
                >
                  <span className="text-sm text-ink2">{link.kind}</span>
                  <span className="mt-1.5 flex items-start justify-between gap-3 text-[1.0625rem] font-semibold leading-snug">
                    {link.label}
                    <Chevron className="mt-1 h-3.5 w-3.5 shrink-0 text-accent transition-transform group-hover:translate-x-0.5" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <footer className={`${wrap} mt-16 md:mt-20`}>
        <div className="flex flex-col gap-6 border-t border-[#cdd6e1] pt-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <Byline />
            <p className="text-sm text-ink2">
              Last checked: <time dateTime={meta.lastChecked}>{formatDate(meta.lastChecked)}</time>
            </p>
          </div>
          <AppStoreButton size="md" />
        </div>
      </footer>

      {ld.map((object, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(object) }} />
      ))}
    </article>
  );
}
