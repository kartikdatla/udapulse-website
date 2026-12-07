import Link from 'next/link';
import { NAV_LINKS, SITE } from '@/lib/site';

export function Header() {
  return (
    <header className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
      <Link href="/" className="text-lg font-bold text-ink no-underline">
        {SITE.name}
      </Link>
      <nav aria-label="Main">
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium">
          {NAV_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-ink2 no-underline hover:text-ink">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
