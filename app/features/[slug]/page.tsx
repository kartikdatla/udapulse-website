import type { MDXContent } from 'mdx/types';
import type { Metadata } from 'next';
import { PhoneClip } from '@/components/media/PhoneClip';
import { ProductLayout } from '@/components/site/ProductLayout';
import { getPage, getPages, pageMetadata } from '@/lib/content';

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;

// The clip beside each feature page's H1. More clips sit in the body, in the MDX.
const HERO_CLIPS: Record<string, { name: string; label: string }> = {
  logging: {
    name: '01-log-band',
    label: 'Home in UDA Pulse: tapping Band 2a, Band 1 and Band 2b in Quick log, with the UDA ring filling as each one is saved.',
  },
  'pace-and-targets': {
    name: '01-log-band',
    label:
      "Home in UDA Pulse: today's UDAs in the ring, the UDAs still to go today, and the contract year against the target with how far ahead of pace it is.",
  },
  'pay-check': {
    name: '03-paycheck',
    label:
      'The monthly pay check in Reports: what September and October should pay from UDAs, private income and lab bills, then the boxes for the figures on your statement.',
  },
  'tax-estimate': {
    name: '04-tax',
    label:
      'The Tax Summary: where you pay income tax, income so far, tax so far and the amount to set aside, then the full-year estimate and the monthly amount.',
  },
  'private-work': {
    name: '05-private',
    label:
      'Logging a private crown in Detailed mode: choosing the type, skipping the teeth, typing the price, marking it paid in full and saving it.',
  },
  'reports-and-records': {
    name: '06-reports',
    label:
      'Reports for a month, an earlier month and the NHS year: UDAs against target, days worked, income from NHS and private work, and UDAs by band.',
  },
};

export function generateStaticParams() {
  return getPages('feature').map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return pageMetadata(getPage('feature', slug));
}

export default async function FeaturePage({ params }: Props) {
  const { slug } = await params;
  const page = getPage('feature', slug);
  // Only this kind's MDX is in this route's bundle, so other pages' client components never ship here.
  const Body: MDXContent = (await import(`@/content/feature/${slug}.mdx`)).default;
  const clip = HERO_CLIPS[slug];
  return (
    <ProductLayout
      meta={page.meta}
      path={page.path}
      crumbs={[
        { name: 'Home', href: '/' },
        { name: 'Features', href: '/features/' },
      ]}
      media={clip && <PhoneClip name={clip.name} label={clip.label} priority />}
    >
      <Body />
    </ProductLayout>
  );
}
