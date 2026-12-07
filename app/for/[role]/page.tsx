import type { Metadata } from 'next';
import { ProductLayout } from '@/components/site/ProductLayout';
import { getPage, getPages, pageMetadata } from '@/lib/content';
import { loadBody } from '@/lib/mdx';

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
  const Body = await loadBody('role', role);
  return (
    <ProductLayout meta={page.meta} path={page.path} crumbs={[{ name: 'Home', href: '/' }]}>
      <Body />
    </ProductLayout>
  );
}
