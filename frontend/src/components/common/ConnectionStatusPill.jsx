import { RefreshCw } from 'lucide-react';
import { useSystemStatus } from '../../hooks/useSystemStatus';

const STATUS_META = {
  connected: {
    label: 'API Connected',
    dotClass: 'bg-status-success',
    pillClass: 'border-emerald-500/25 bg-emerald-500/10 text-status-success',
  },
  connecting: {
    label: 'Connecting...',
    dotClass: 'bg-status-warning animate-pulse',
    pillClass: 'border-amber-500/25 bg-amber-500/10 text-status-warning',
  },
  unavailable: {
    label: 'API Unavailable',
    dotClass: 'bg-status-danger',
    pillClass: 'border-red-500/25 bg-red-500/10 text-status-danger',
  },
};

export function ConnectionStatusPill({ compact = false }) {
  const { status, refreshHealth } = useSystemStatus();
  const meta = STATUS_META[status] || STATUS_META.unavailable;

  return (
    <button
      type="button"
      onClick={refreshHealth}
      title="Click to re-check backend API health"
      className={`inline-flex items-center gap-2 rounded-full border px-2.5 py-1 text-xs font-medium transition-opacity hover:opacity-85 ${meta.pillClass}`}
    >
      <span className={`h-2 w-2 rounded-full ${meta.dotClass}`} aria-hidden="true" />
      {!compact && <span>{meta.label}</span>}
      <RefreshCw
        className={`h-3 w-3 opacity-70 ${status === 'connecting' ? 'animate-spin' : ''}`}
        aria-hidden="true"
      />
    </button>
  );
}
