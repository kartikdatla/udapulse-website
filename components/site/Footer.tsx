import Link from 'next/link';
import { FOOTER_LINKS, SITE } from '@/lib/site';

export function Footer() {
  return (
    <footer className="mx-auto mt-16 max-w-5xl border-t border-edge px-5 py-8 text-sm text-ink2">
      <nav aria-label="Footer">
        <ul className="flex flex-wrap gap-x-6 gap-y-2">
          {FOOTER_LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="text-ink2 no-underline hover:text-ink">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <p className="mt-4">
        Made by <Link href={SITE.author.url}>{SITE.author.name}</Link>, NHS dentist
      </p>
    </footer>
  );
}
