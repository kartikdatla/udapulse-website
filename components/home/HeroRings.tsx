// The app's Home rings, drawn large behind the hero phone: grey tracks, an ink outer ring and a blue
// inner ring ending in a white dot. Decoration only, with no figures; they draw in once on load.
export function HeroRings({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 400" aria-hidden="true" focusable="false" className={`hero-rings ${className}`} fill="none">
      <circle cx="200" cy="200" r="180" stroke="#ffffff" strokeOpacity=".75" strokeWidth="13" />
      <circle cx="200" cy="200" r="155" stroke="#ffffff" strokeOpacity=".75" strokeWidth="13" />
      <path
        className="hero-ring hero-ring-outer"
        pathLength={1}
        d="M200 20a180 180 0 1 1-155.88 90"
        stroke="#14161A"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <path
        className="hero-ring hero-ring-inner"
        pathLength={1}
        d="M200 45a155 155 0 1 1-118.74 254.63"
        stroke="#2447C4"
        strokeWidth="13"
        strokeLinecap="round"
      />
      <circle className="hero-ring-dot" cx="81.26" cy="299.63" r="9" fill="#ffffff" stroke="#14161A" strokeWidth="3" />
    </svg>
  );
}
