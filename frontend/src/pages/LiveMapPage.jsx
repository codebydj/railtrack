import { Compass, Layers, LocateFixed, MapPin, Minus, Plus, TrainFront } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';

export function LiveMapPage() {
  return (
    <div className="space-y-4">
      <PageHeader
        title="Live Train Map"
        description="India-wide real-time railway tracking workspace."
        badge={<Badge variant="info">Leaflet Integration Ready</Badge>}
      />

      <Card padding="p-0" className="overflow-hidden">
        {/* Top map toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-surface-border bg-surface-elevated px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-medium text-ink-secondary">
            <MapPin className="h-4 w-4 text-brand" aria-hidden="true" />
            <span>Viewport: India Rail Network (20.5937° N, 78.9629° E)</span>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="warning">Live Tracking Disabled in Part 1</Badge>
          </div>
        </div>

        {/* Map Canvas Container (Prepared for future Leaflet mount) */}
        <div
          id="railtrack-map-container"
          className="relative flex min-h-[460px] flex-col items-center justify-center bg-surface-bg p-6 text-center sm:min-h-[540px]"
        >
          {/* Subtle coordinate grid overlay */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 opacity-35 dark:opacity-20"
            style={{
              backgroundImage:
                'linear-gradient(to right, var(--color-border) 1px, transparent 1px), linear-gradient(to bottom, var(--color-border) 1px, transparent 1px)',
              backgroundSize: '40px 40px',
            }}
          />

          {/* Disabled map control cluster (UI preview) */}
          <div className="absolute right-4 top-4 z-10 flex flex-col gap-1.5">
            <button
              type="button"
              disabled
              aria-label="Zoom in (disabled in Part 1)"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-border bg-surface-card text-ink-secondary opacity-60 cursor-not-allowed shadow-sm"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled
              aria-label="Zoom out (disabled in Part 1)"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-border bg-surface-card text-ink-secondary opacity-60 cursor-not-allowed shadow-sm"
            >
              <Minus className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled
              aria-label="Map layers (disabled in Part 1)"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-border bg-surface-card text-ink-secondary opacity-60 cursor-not-allowed shadow-sm"
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled
              aria-label="Center map (disabled in Part 1)"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-border bg-surface-card text-ink-secondary opacity-60 cursor-not-allowed shadow-sm"
            >
              <LocateFixed className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {/* Center Notice Card */}
          <div className="relative z-10 max-w-md rounded-2xl border border-surface-border bg-surface-card/95 p-6 shadow-md backdrop-blur-sm">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
              <Compass className="h-6 w-6" aria-hidden="true" />
            </div>
            <h2 className="text-lg font-semibold text-ink-primary">
              Live Train Tracking Map — Coming Soon
            </h2>
            <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
              This map workspace is structured for future Leaflet integration and real-time train
              telemetry. No fabricated train positions are displayed in Part 1.
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs text-ink-secondary">
              <span className="inline-flex items-center gap-1 rounded-md border border-surface-border bg-surface-elevated px-2.5 py-1">
                <TrainFront className="h-3.5 w-3.5 text-brand" aria-hidden="true" />
                Corridor Overlays
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-surface-border bg-surface-elevated px-2.5 py-1">
                Station Markers
              </span>
              <span className="inline-flex items-center gap-1 rounded-md border border-surface-border bg-surface-elevated px-2.5 py-1">
                Live GPS / NTES Feed
              </span>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
