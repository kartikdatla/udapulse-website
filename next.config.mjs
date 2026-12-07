import createMDX from '@next/mdx';
import remarkFrontmatter from 'remark-frontmatter';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  trailingSlash: true,
  images: { unoptimized: true },
  poweredByHeader: false,
};

// Frontmatter is read by lib/content.ts; remark-frontmatter keeps it out of the rendered body.
const withMDX = createMDX({
  options: { remarkPlugins: [remarkFrontmatter] },
});

export default withMDX(nextConfig);
