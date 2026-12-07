import type { MDXComponents } from 'mdx/types';
import Link from 'next/link';
import { fact, type FactFormat } from '@/lib/facts';

// A figure from content/app-facts.json, for example <Fact k="contract.urgentTotal" />.
// Never type a contract figure into a page: the build's figure check fails on it.
export function Fact({ k, format }: { k: string; format?: FactFormat }) {
  return <>{fact(k, format)}</>;
}

// A worked example with made-up figures. The figure check skips anything inside it.
export function Example({ children }: { children: React.ReactNode }) {
  return (
    <div data-example className="my-6 rounded-2xl border border-edge bg-card p-5 [&>:first-child]:mt-0">
      {children}
    </div>
  );
}

const components: MDXComponents = {
  Fact,
  Example,
  h2: (props) => <h2 className="mt-10 text-2xl font-semibold" {...props} />,
  h3: (props) => <h3 className="mt-8 text-xl font-semibold" {...props} />,
  p: (props) => <p className="mt-4 leading-relaxed" {...props} />,
  ul: (props) => <ul className="mt-4 list-disc space-y-2 pl-6" {...props} />,
  ol: (props) => <ol className="mt-4 list-decimal space-y-2 pl-6" {...props} />,
  table: (props) => (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full border-collapse text-left" {...props} />
    </div>
  ),
  th: (props) => <th className="border-b border-edge py-2 pr-4 font-semibold" {...props} />,
  td: (props) => <td className="border-b border-edge py-2 pr-4" {...props} />,
  a: ({ href = '', ...props }) =>
    href.startsWith('/') ? <Link href={href} {...props} /> : <a href={href} rel="noopener noreferrer" {...props} />,
};

export function useMDXComponents(overrides: MDXComponents): MDXComponents {
  return { ...components, ...overrides };
}
