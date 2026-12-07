import Link from 'next/link';
import { ROLES, rolePath } from '@/components/site/catalogue';
import { Chevron } from '@/components/site/Chevron';
import { ROLES_SECTION as S } from '@/content/home';
import { Section } from './Section';

const nameOf = (slug: string) => ROLES.find((r) => r.slug === slug)?.name ?? slug;

// Six roles as one panel of links, ruled into cells, rather than six separate cards.
export function Roles() {
  return (
    <Section id="roles" heading={S.heading} intro={S.intro}>
      <ul className="mt-12 grid gap-px overflow-hidden rounded-panel border border-edge bg-edge shadow-card sm:grid-cols-2 lg:grid-cols-3">
        {S.roles.map((role) => (
          <li key={role.slug} className="bg-card">
            <Link
              href={rolePath(role.slug)}
              className="group flex h-full flex-col gap-2 p-6 text-ink no-underline transition-colors hover:bg-[#f7f9fc] hover:no-underline sm:p-7"
            >
              <span className="flex items-center justify-between gap-3 text-[1.1875rem] font-semibold">
                {nameOf(role.slug)}
                <Chevron className="h-4 w-4 text-ink2 transition-transform group-hover:translate-x-0.5 group-hover:text-accent" />
              </span>
              <span className="text-[0.96875rem] leading-relaxed text-ink2">{role.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
