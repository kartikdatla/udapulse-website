import type { Metadata } from 'next';
import { Fragment, type ReactNode } from 'react';
import { facts } from '@/lib/facts';
import { breadcrumbLd, jsonLdString } from '@/lib/jsonld';

// The privacy policy, rendered from the app's own policy text (content/app-facts.json, synced from
// PrivacyPolicyScreen.tsx), so the two never differ. Wording is unchanged: "**Label.**" is shown in bold,
// "• " lines become a list, and each "\n" starts a new line.
export const metadata: Metadata = {
  title: 'Privacy policy',
  description:
    'The UDA Pulse privacy policy: what the app keeps on your phone, what leaves it and when, and your rights. The same policy as in the app.',
  alternates: { canonical: '/privacy-policy/' },
};

function inline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, index) =>
    part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : part,
  );
}

// One paragraph of the app's text: plain lines, and runs of "• " lines as a list.
function Paragraph({ text }: { text: string }) {
  const blocks: { list: boolean; lines: string[] }[] = [];
  for (const line of text.split('\n')) {
    const list = line.startsWith('• ');
    const last = blocks[blocks.length - 1];
    if (list && last?.list) last.lines.push(line.slice(2));
    else blocks.push({ list, lines: [list ? line.slice(2) : line] });
  }
  return (
    <>
      {blocks.map((block, index) =>
        block.list ? (
          <ul key={index} className="mt-3 list-disc space-y-1.5 pl-6">
            {block.lines.map((line) => (
              <li key={line}>{inline(line)}</li>
            ))}
          </ul>
        ) : (
          <p key={index} className={index === 0 ? 'mt-4 leading-relaxed' : 'mt-1 leading-relaxed'}>
            {inline(block.lines[0])}
          </p>
        ),
      )}
    </>
  );
}

export default function PrivacyPolicyPage() {
  const { privacy } = facts;
  const ld = breadcrumbLd([
    { name: 'Home', path: '/' },
    { name: 'Privacy policy', path: '/privacy-policy/' },
  ]);
  return (
    <article className="mx-auto max-w-3xl px-5 py-10">
      <h1 className="text-3xl font-bold leading-tight sm:text-4xl">Privacy policy</h1>
      <p className="mt-3 text-lg text-ink2">UDA Pulse</p>
      <p className="mt-1 text-sm text-ink2">Effective date: {privacy.effectiveDate}</p>
      <p className="text-sm text-ink2">Last updated: {privacy.lastUpdated}</p>
      <p className="mt-4 text-sm text-ink2">
        This is the same policy as the one in the app, under Settings, &quot;Help and about&quot;.
      </p>
      {privacy.intro.map((text) => (
        <Paragraph key={text} text={text} />
      ))}
      {privacy.sections.map((section) => (
        <section key={section.heading}>
          <h2 className="mt-10 text-2xl font-semibold">{section.heading}</h2>
          {section.paragraphs.map((text, index) => (
            <Fragment key={index}>
              <Paragraph text={text} />
            </Fragment>
          ))}
        </section>
      ))}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(ld) }} />
    </article>
  );
}
