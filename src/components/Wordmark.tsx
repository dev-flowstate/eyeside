/** The Eyeside eye: an almond eye whose yellow iris carries a clock hand pointing to 12. */
export function EyeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <path
        d="M4 24C11 12.5 37 12.5 44 24C37 35.5 11 35.5 4 24Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      <circle cx="24" cy="24" r="8.5" fill="var(--primary)" />
      <path d="M24 24V17.5" stroke="var(--primary-ink)" strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="24" cy="24" r="1.8" fill="var(--primary-ink)" />
    </svg>
  );
}

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={className} role="img" aria-label="Eyeside" lang="en" dir="ltr">
      <EyeIcon className="wordmark-icon" />
      <span className="wordmark-text" aria-hidden="true">
        Eyeside
      </span>
    </span>
  );
}
