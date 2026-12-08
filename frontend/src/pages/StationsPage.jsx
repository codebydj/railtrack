import { useState } from 'react';
import { Building2, Search } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';

export function StationsPage() {
  const [stationQuery, setStationQuery] = useState('');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Stations & Live Boards"
        description="Search Indian Railway stations by code or name to view live arrival/departure boards."
        badge={<Badge variant="neutral">Future Phase</Badge>}
      />

      <Card>
        <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={stationQuery}
              onChange={(e) => setStationQuery(e.target.value)}
              aria-label="Station code or name"
              placeholder="Enter station code or name (e.g., NDLS, CSMT, HWH)..."
              className="h-11 w-full rounded-lg border border-surface-border bg-surface-elevated pl-10 pr-4 text-sm text-ink-primary placeholder:text-ink-secondary focus:border-brand focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled
            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand px-5 text-sm font-semibold text-white opacity-60 cursor-not-allowed"
          >
            View Station Board
          </button>
        </form>
      </Card>

      <EmptyState
        icon={Building2}
        title="Station Directory & Live Boards Pending"
        description="Station master data, platform assignments, and live arrival/departure boards will be integrated in an upcoming phase."
      />
    </div>
  );
}
