const VARIANTS = {
  success:
    'bg-emerald-500/12 text-emerald-700 border-emerald-500/25 dark:bg-emerald-500/15 dark:text-emerald-300 dark:border-emerald-500/30',
  warning:
    'bg-amber-500/12 text-amber-800 border-amber-500/25 dark:bg-amber-500/15 dark:text-amber-300 dark:border-amber-500/30',
  danger:
    'bg-red-500/12 text-red-700 border-red-500/25 dark:bg-red-500/15 dark:text-red-300 dark:border-red-500/30',
  info:
    'bg-brand/10 text-blue-700 border-brand/25 dark:bg-brand/20 dark:text-blue-300 dark:border-brand/35',
  neutral:
    'bg-surface-elevated text-ink-secondary border-surface-border',
};

export function Badge({ children, variant = 'neutral', className = '' }) {
  const styles = VARIANTS[variant] || VARIANTS.neutral;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles} ${className}`}
    >
      {children}
    </span>
  );
}
