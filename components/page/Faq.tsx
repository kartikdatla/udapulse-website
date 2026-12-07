// The visible FAQ. Its text must match the FAQPage JSON-LD exactly, so both come from the same list.
export function Faq({ items, heading = 'Common questions' }: { items: { q: string; a: string }[]; heading?: string }) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby="faq-heading" className="mt-12">
      <h2 id="faq-heading" className="text-2xl font-semibold">
        {heading}
      </h2>
      <div className="mt-4 space-y-4">
        {items.map((item) => (
          <div key={item.q} className="rounded-2xl border border-edge bg-card p-5">
            <h3 className="font-semibold">{item.q}</h3>
            <p className="mt-2 text-ink2">{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
