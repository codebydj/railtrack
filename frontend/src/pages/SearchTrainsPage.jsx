import { useState } from 'react';
import { Search, Train } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';

export function SearchTrainsPage() {
  const [query, setQuery] = useState('');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Search Trains"
        description="Find Indian Railways trains by train number or train name."
        badge={<Badge variant="neutral">Phase 2 Integration</Badge>}
      />

      <Card>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Train number or name"
              placeholder="Enter 5-digit train number or name (e.g., 12301, Howrah Rajdhani)"
              className="h-11 w-full rounded-lg border border-surface-border bg-surface-elevated pl-10 pr-4 text-sm text-ink-primary placeholder:text-ink-secondary focus:border-brand focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-white opacity-60 cursor-not-allowed"
          >
            Search (Demo)
          </button>
        </form>
      </Card>

      <EmptyState
        icon={Train}
        title="Railway Data Integration Coming Soon"
        description="Live train schedules, route timetables, and running status will be connected in a later phase. No simulated or fake train results are shown here."
      />
    </div>
  );
}
