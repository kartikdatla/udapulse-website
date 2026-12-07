import type { ReactNode } from 'react';

// A table for the guide and answer pages. The MDX setup has no GFM, so markdown pipe tables do not render;
// pages pass the header and rows instead. Styled like the table mapping in mdx-components.tsx.
// `nowrap` lists the columns kept on one line (short ones such as "Band 2a" or a fee), so the long text
// column takes the width on a phone.
export function Table({ head, rows, nowrap = [] }: { head: ReactNode[]; rows: ReactNode[][]; nowrap?: number[] }) {
  const wrap = (column: number) => (nowrap.includes(column) ? ' whitespace-nowrap' : '');
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            {head.map((cell, c) => (
              <th key={c} scope="col" className={`border-b border-edge py-2 pr-4 align-bottom font-semibold${wrap(c)}`}>
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} className={`border-b border-edge py-2 pr-4 align-top${wrap(c)}`}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
