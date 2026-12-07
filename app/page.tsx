import type { Metadata } from 'next';
import { CalculatorSection } from '@/components/home/CalculatorSection';
import { Features } from '@/components/home/Features';
import { Hero } from '@/components/home/Hero';
import { HomeFaq } from '@/components/home/HomeFaq';
import { Plans } from '@/components/home/Plans';
import { PrivateByDesign } from '@/components/home/PrivateByDesign';
import { Roles } from '@/components/home/Roles';
import { WhatItIs } from '@/components/home/WhatItIs';
import { homeJsonLd } from '@/content/home';
import { jsonLdString } from '@/lib/jsonld';
import { SITE, SITE_DESCRIPTION } from '@/lib/site';

const HOME_META_DESCRIPTION =
  'An iPhone app that tracks your NHS UDAs and private income against your target, day by day, and checks your monthly pay. Made by an NHS dentist.';

export const metadata: Metadata = {
  title: { absolute: 'UDA Pulse: UDA tracker for dentists, therapists, hygienists' },
  // The two quotable sentences (SITE_DESCRIPTION) run past what a search result shows, so the meta
  // description is shorter.
  description: HOME_META_DESCRIPTION,
  alternates: { canonical: '/' },
  openGraph: {
    title: 'UDA Pulse: know where you stand on your UDAs, every day',
    description: SITE_DESCRIPTION,
    url: `${SITE.url}/`,
    siteName: SITE.name,
    type: 'website',
    locale: 'en_GB',
    images: [{ url: '/images/og-image.jpg' }],
  },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <WhatItIs />
      <Features />
      <Roles />
      <CalculatorSection />
      <PrivateByDesign />
      <Plans />
      <HomeFaq />
      {homeJsonLd().map((object, index) => (
        <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(object) }} />
      ))}
    </>
  );
}
