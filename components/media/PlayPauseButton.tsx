'use client';

export function PlayPauseButton({
  paused,
  label,
  onToggle,
  className = '',
}: {
  paused: boolean;
  label: string;
  onToggle: () => void;
  className?: string;
}) {
  const action = paused ? 'Play' : 'Pause';
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={`${action}: ${label}`}
      className={`inline-flex h-9 items-center gap-2 rounded-full border border-white/80 bg-white/70 pl-3 pr-3.5 text-[0.8125rem] font-medium text-ink2 shadow-[0_1px_2px_rgba(20,22,26,0.06)] backdrop-blur transition-colors hover:bg-white hover:text-ink ${className}`}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3 w-3" fill="currentColor">
        {paused ? <path d="M4.5 2.6v10.8l8.6-5.4z" /> : <path d="M4 2.5h2.8v11H4zm5.2 0H12v11H9.2z" />}
      </svg>
      {action}
    </button>
  );
}
