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
      className={`inline-flex items-center gap-1.5 rounded-full border border-edge bg-card px-3 py-1.5 text-sm font-medium text-ink shadow-sm hover:bg-bg1 ${className}`}
    >
      <svg viewBox="0 0 16 16" aria-hidden="true" className="h-3.5 w-3.5" fill="currentColor">
        {paused ? <path d="M4 2.5v11l9-5.5z" /> : <path d="M4 2.5h3v11H4zm5 0h3v11H9z" />}
      </svg>
      {action}
    </button>
  );
}
