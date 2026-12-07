export function PremiumTag({ label = 'Premium' }: { label?: string }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center rounded-full bg-accent/10 px-2.5 text-[0.8125rem] font-semibold text-accent">
      {label}
    </span>
  );
}
