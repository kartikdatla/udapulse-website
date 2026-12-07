import type { Metadata } from 'next';
import Link from 'next/link';
import { ArticleLayout } from '@/components/page/ArticleLayout';
import { getPage, getPages, pageMetadata } from '@/lib/content';
import { loadBody } from '@/lib/mdx';

// The UDA answers index: the calculator and the contract guide first, then every answer.
const page = () => getPage('core', 'uda');
const FIRST = ['uda-calculator', 'nhs-dental-contract-2026-27'];

export function generateMetadata(): Metadata {
  return pageMetadata(page());
}

export default async function UdaAnswersPage() {
  const { meta, path } = page();
  const answers = getPages('answer');
  const ordered = [
    ...FIRST.map((slug) => answers.find((a) => a.slug === slug)).filter((a) => a !== undefined),
    ...answers.filter((a) => !FIRST.includes(a.slug)),
  ];
  const Body = await loadBody('core', 'uda');
  return (
    <ArticleLayout meta={meta} path={path}>
      <ul className="grid gap-3 sm:grid-cols-2">
        {ordered.map((answer) => (
          <li key={answer.slug}>
            <Link
              href={answer.path}
              className="block h-full rounded-2xl border border-edge bg-card p-5 no-underline hover:border-accent"
            >
              <span className="block font-semibold text-ink">{answer.meta.h1}</span>
              <span className="mt-1 block text-sm leading-relaxed text-ink2">{answer.meta.description}</span>
            </Link>
          </li>
        ))}
      </ul>
      <Body />
    </ArticleLayout>
  );
}
