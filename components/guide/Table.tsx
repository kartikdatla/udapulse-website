import type { ReactNode } from 'react';

// A table for the guide and answer pages. The MDX setup has no GFM, so markdown pipe tables do not render;
// pages pass the header and rows instead. Styled like the table mapping in mdx-components.tsx.
export function Table({ head, rows }: { head: ReactNode[]; rows: ReactNode[][] }) {
  return (
    <div className="mt-6 overflow-x-auto">
      <table className="w-full border-collapse text-left">
        <thead>
          <tr>
            {head.map((cell, c) => (
              <th key={c} scope="col" className="border-b border-edge py-2 pr-4 align-bottom font-semibold">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, r) => (
            <tr key={r}>
              {row.map((cell, c) => (
                <td key={c} className="border-b border-edge py-2 pr-4 align-top">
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
