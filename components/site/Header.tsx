import Link from 'next/link';
import { NAV_LINKS, SITE } from '@/lib/site';
import { LogoMark } from './LogoMark';

const LINK =
  'inline-flex h-10 items-center rounded-full px-2.5 text-[0.9375rem] font-medium text-ink2 no-underline transition-colors hover:bg-white/80 hover:text-ink hover:no-underline sm:px-3.5';

export function Header() {
  return (
    <header className="relative z-40 md:sticky md:top-0 md:border-b md:border-white/70 md:bg-[#e8eef5]/80 md:backdrop-blur-xl md:backdrop-saturate-150">
      <div className="wrap flex flex-wrap items-center justify-between gap-x-6 gap-y-2 pb-2 pt-4 md:h-[4.25rem] md:py-0">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-lg text-[1.1875rem] font-semibold tracking-[-0.01em] text-ink no-underline hover:no-underline"
        >
          <LogoMark />
          {SITE.name}
        </Link>
        <nav aria-label="Main" className="-mx-2.5 w-[calc(100%+1.25rem)] md:mx-0 md:w-auto">
          <ul className="flex items-center justify-between md:justify-end md:gap-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={link.href === '/download/' ? 'btn-ink ml-1 h-10 px-4 text-[0.9375rem] md:ml-2' : LINK}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}
