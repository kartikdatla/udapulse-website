// The app's Home rings in miniature: an ink outer ring and a blue inner ring on grey tracks.
export function LogoMark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" aria-hidden="true" className={className} fill="none">
      <circle cx="16" cy="16" r="13" stroke="#14161A" strokeOpacity=".1" strokeWidth="3.2" />
      <circle cx="16" cy="16" r="7.6" stroke="#2447C4" strokeOpacity=".14" strokeWidth="3.2" />
      <path d="M16 3a13 13 0 1 1-12.36 17" stroke="#14161A" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M16 8.4a7.6 7.6 0 1 1-6.58 11.4" stroke="#2447C4" strokeWidth="3.2" strokeLinecap="round" />
    </svg>
  );
}
