import Link from 'next/link';

export function Related({ links }: { links: { href: string; label: string }[] }) {
  if (links.length === 0) return null;
  return (
    <nav aria-labelledby="related-heading" className="mt-12">
      <h2 id="related-heading" className="text-2xl font-semibold">
        Related
      </h2>
      <ul className="mt-4 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="font-medium">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
