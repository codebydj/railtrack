import { Badge } from './Badge';

export function EmptyState({
  icon: Icon,
  title,
  description,
  badgeText = 'Coming in a Future Phase',
  action = null,
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-surface-border bg-surface-card px-6 py-12 text-center">
      {Icon && (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
          <Icon className="h-6 w-6" aria-hidden="true" />
        </div>
      )}
      {badgeText && (
        <Badge variant="info" className="mb-3">
          {badgeText}
        </Badge>
      )}
      <h3 className="text-base font-semibold text-ink-primary">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm text-ink-secondary leading-relaxed">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
