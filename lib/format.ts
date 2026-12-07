// Formatting with no data imports, so client components can use it without bundling app-facts.json.

export function money(n: number): string {
  const pence = !Number.isInteger(n);
  return `£${n.toLocaleString('en-GB', { minimumFractionDigits: pence ? 2 : 0, maximumFractionDigits: 2 })}`;
}

// "2026-04-01" -> "1 April 2026"
export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
