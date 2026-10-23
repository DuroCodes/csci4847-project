export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" className={className} aria-hidden>
      <rect x="2" y="2" width="15" height="15" rx="2.5" fill="var(--color-ink)" />
      <rect x="19" y="7" width="7" height="10" rx="2" fill="var(--color-accent)" />
      <rect x="7" y="19" width="10" height="7" rx="2" fill="var(--color-accent)" />
      <rect x="19" y="19" width="7" height="7" rx="2" fill="var(--color-ink)" opacity="0.3" />
    </svg>
  );
}
