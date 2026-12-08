export function Card({ children, className = '', padding = 'p-5', ...props }) {
  return (
    <div
      className={`rounded-xl border border-surface-border bg-surface-card shadow-sm transition-colors ${padding} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
