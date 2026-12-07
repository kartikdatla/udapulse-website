import Link from 'next/link';
import { FOOTER_LINKS, SITE } from '@/lib/site';
import { AppStoreButton } from './AppStoreButton';
import { FEATURES, featurePath, ROLES, rolePath } from './catalogue';
import { LogoMark } from './LogoMark';

const LINK = 'text-ink2 no-underline transition-colors hover:text-ink hover:underline';

function Column({ heading, links }: { heading: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <p className="text-[0.9375rem] font-semibold text-ink">{heading}</p>
      <ul className="mt-4 space-y-2.5 text-[0.9375rem]">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className={LINK}>
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="mt-24 border-t border-white/80 bg-white/45 sm:mt-32">
      <div className="wrap grid gap-12 py-14 md:grid-cols-[1.35fr_1fr_1fr_1fr] md:gap-8 md:py-16">
        <div className="max-w-sm">
          <Link href="/" className="inline-flex items-center gap-2.5 text-[1.125rem] font-semibold text-ink no-underline hover:no-underline">
            <LogoMark className="h-6 w-6" />
            {SITE.name}
          </Link>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-ink2">
            UDAs, private income, pay and tax, tracked against your target day by day. For iPhone.
          </p>
          <div className="mt-6">
            <AppStoreButton size="md" />
          </div>
        </div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:col-span-3 md:gap-8">
          <Column heading="UDA Pulse" links={FOOTER_LINKS} />
          <Column heading="Features" links={FEATURES.map((f) => ({ href: featurePath(f.slug), label: f.name }))} />
          <Column heading="Who it is for" links={ROLES.map((r) => ({ href: rolePath(r.slug), label: r.name }))} />
        </nav>
      </div>
      <div className="border-t border-edge/70">
        <div className="wrap flex flex-col gap-2 py-6 text-sm text-ink2 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Made by{' '}
            <Link href={SITE.author.url} className="font-medium">
              {SITE.author.name}
            </Link>
            , NHS dentist
          </p>
          <p>This site uses no analytics and no cookies.</p>
        </div>
      </div>
    </footer>
  );
}
