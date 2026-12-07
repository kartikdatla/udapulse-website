import Link from 'next/link';
import { Chevron } from '@/components/site/Chevron';
import { PRIVACY_SECTION as S } from '@/content/home';

const ICONS: Record<string, React.ReactNode> = {
  'No account': <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8c.8-3.4 3.6-5.5 7-5.5s6.2 2.1 7 5.5M4 4l16 16" />,
  'No analytics or adverts': (
    <path d="M3 3l18 18M10.6 5.1A9.8 9.8 0 0 1 12 5c5 0 9 5 9 7a9.5 9.5 0 0 1-2.3 3.4M6.1 6.1C4 7.5 3 10.2 3 12c0 2 4 7 9 7a9 9 0 0 0 4.9-1.4M9.9 9.9a3 3 0 0 0 4.2 4.2" />
  ),
  Voice: <path d="M12 3a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-6.5 9a6.5 6.5 0 0 0 13 0M12 18.5V21" />,
  'Practice teams': (
    <path d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 9c.6-3 3-5 6-5s5.4 2 6 5m1-9a3 3 0 1 0-1.2-5.75M17.5 15c1.9.5 3.2 2.3 3.5 5" />
  ),
};

// The one dark panel on the page, in the app's ink: the privacy promises, in the policy's own words.
export function PrivateByDesign() {
  return (
    <section aria-labelledby="privacy-heading" className="wrap mt-24 md:mt-36">
      <div className="rounded-panel bg-ink px-6 py-12 text-white shadow-lift sm:px-10 md:px-14 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <h2 id="privacy-heading" className="text-title font-normal">
              {S.heading}
            </h2>
            <p className="mt-5 text-lead text-white/75">{S.intro}</p>
            <p className="mt-8">
              <Link
                href={S.policy.href}
                className="inline-flex items-center gap-1.5 font-semibold text-white underline decoration-white/40 underline-offset-4 hover:decoration-white focus-visible:outline-white"
              >
                {S.policy.label}
                <Chevron />
              </Link>
            </p>
          </div>
          <ul className="grid gap-x-10 gap-y-9 sm:grid-cols-2">
            {S.items.map((item) => (
              <li key={item.title} className="border-t border-white/15 pt-6">
                <svg
                  viewBox="0 0 24 24"
                  aria-hidden="true"
                  className="h-6 w-6 text-[#9fb3f2]"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  {ICONS[item.title]}
                </svg>
                <h3 className="mt-4 text-[1.125rem] font-semibold">{item.title}</h3>
                <p className="mt-2 text-[0.96875rem] leading-relaxed text-white/70">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
