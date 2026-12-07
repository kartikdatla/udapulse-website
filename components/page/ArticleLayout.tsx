import { AppStoreButton } from '@/components/site/AppStoreButton';
import { relatedLinks, type PageMeta } from '@/lib/content';
import { formatDate } from '@/lib/facts';
import { jsonLdFor, jsonLdString } from '@/lib/jsonld';
import { Byline } from './Byline';
import { Faq } from './Faq';
import { Related } from './Related';

export type ArticleLayoutProps = {
  meta: PageMeta;
  path: string;
  children?: React.ReactNode;
  // More JSON-LD for this page, such as SoftwareApplication on the download page.
  extraJsonLd?: object[];
};

// H1, the answer as the first paragraph, the body, FAQ, related links, byline, last checked, App Store button.
export function ArticleLayout({ meta, path, children, extraJsonLd = [] }: ArticleLayoutProps) {
  const ld = [...jsonLdFor(meta, path), ...extraJsonLd];
  return (
    <article className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-3xl font-bold leading-tight sm:text-4xl">{meta.h1}</h1>
      <p className="mt-5 text-lg leading-relaxed sm:text-xl">{meta.answer}</p>
      {children && <div className="mt-8">{children}</div>}
      <Faq items={meta.faq} />
      <Related links={relatedLinks(meta.related)} />
      <footer className="mt-12 space-y-4 border-t border-edge pt-6">
        <Byline />
        <p className="text-sm text-ink2">
          Last checked: <time dateTime={meta.lastChecked}>{formatDate(meta.lastChecked)}</time>
        </p>
        <AppStoreButton size="md" />
      </footer>
      {ld.map((object, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(object) }} />
      ))}
    </article>
  );
}
