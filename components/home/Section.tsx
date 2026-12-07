export function SectionHeading({ id, heading, intro }: { id: string; heading: string; intro?: string }) {
  return (
    <div className="max-w-[42rem]">
      <h2 id={id} className="text-title font-normal text-ink">
        {heading}
      </h2>
      {intro && <p className="mt-5 text-lead text-ink2">{intro}</p>}
    </div>
  );
}

export function Section({
  id,
  heading,
  intro,
  children,
  className = '',
}: {
  id: string;
  heading: string;
  intro?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section aria-labelledby={`${id}-heading`} className={`wrap mt-24 md:mt-36 ${className}`}>
      <SectionHeading id={`${id}-heading`} heading={heading} intro={intro} />
      {children}
    </section>
  );
}
