import type { MDXContent } from 'mdx/types';
import type { Metadata } from 'next';
import { ProductLayout } from '@/components/site/ProductLayout';
import { getPage, getPages, pageMetadata } from '@/lib/content';

type Props = { params: Promise<{ role: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return getPages('role').map((page) => ({ role: page.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { role } = await params;
  return pageMetadata(getPage('role', role));
}

export default async function RolePage({ params }: Props) {
  const { role } = await params;
  const page = getPage('role', role);
  // Only this kind's MDX is in this route's bundle, so other pages' client components never ship here.
  const Body: MDXContent = (await import(`@/content/role/${role}.mdx`)).default;
  return (
    <ProductLayout meta={page.meta} path={page.path} crumbs={[{ name: 'Home', href: '/' }]}>
      <Body />
    </ProductLayout>
  );
}
