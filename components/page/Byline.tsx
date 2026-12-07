import Link from 'next/link';
import { SITE } from '@/lib/site';

export function Byline() {
  return (
    <p className="text-sm text-ink2">
      By <Link href={SITE.author.url}>{SITE.author.name}</Link>, {SITE.author.role}
    </p>
  );
}
