import { BarChart3, Clock, Gauge, TrendingUp } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const DEMO_METRICS = [
  {
    label: 'Corridor Punctuality (Sample)',
    value: '91.4%',
    note: 'DEMO DATA',
    icon: Clock,
  },
  {
    label: 'Avg. Express Speed (Sample)',
    value: '74 km/h',
    note: 'DEMO DATA',
    icon: Gauge,
  },
  {
    label: 'Tracked Routes (Sample)',
    value: '1,240',
    note: 'DEMO DATA',
    icon: TrendingUp,
  },
];

export function RailwayInsightsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Railway Insights"
        description="Network-wide punctuality trends, corridor analytics, and delay patterns."
        badge={<Badge variant="warning">DEMO DATA — Placeholder Layout</Badge>}
      />

      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs text-ink-primary">
        <strong>Notice:</strong> All numbers below are clearly labeled <strong>DEMO DATA</strong>{' '}
        to preview the analytics layout. Live railway analytics will be connected in a future phase.
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        {DEMO_METRICS.map((metric) => {
          const Icon = metric.icon;
          return (
            <Card key={metric.label}>
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-ink-secondary">{metric.label}</span>
                <Icon className="h-4 w-4 text-brand" aria-hidden="true" />
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="text-2xl font-bold text-ink-primary">{metric.value}</span>
                <Badge variant="warning">{metric.note}</Badge>
              </div>
            </Card>
          );
        })}
      </div>

      <Card>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-semibold text-ink-primary">
              Corridor Performance Overview
            </h2>
            <p className="text-xs text-ink-secondary">
              Placeholder chart container for future analytics integration
            </p>
          </div>
          <Badge variant="warning">DEMO DATA</Badge>
        </div>

        <div className="flex h-60 flex-col items-center justify-center rounded-lg border border-dashed border-surface-border bg-surface-elevated p-6 text-center">
          <BarChart3 className="h-8 w-8 text-brand mb-2" aria-hidden="true" />
          <p className="text-sm font-medium text-ink-primary">Analytics Visualization Area</p>
          <p className="mt-1 max-w-md text-xs text-ink-secondary">
            Historical punctuality charts and zone-wise delay heatmaps will render here in future
            phases.
          </p>
        </div>
      </Card>
    </div>
  );
}
