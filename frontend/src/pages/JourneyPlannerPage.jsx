import { useState } from 'react';
import { Calendar, MapPin, Route } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';

export function JourneyPlannerPage() {
  const [fromStation, setFromStation] = useState('');
  const [toStation, setToStation] = useState('');
  const [travelDate, setTravelDate] = useState('');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Journey Planner"
        description="Plan routes, compare trains, and check seat availability between stations."
        badge={<Badge variant="neutral">Demo Interface</Badge>}
      />

      <Card>
        <form
          onSubmit={(e) => e.preventDefault()}
          className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:items-end"
        >
          <div>
            <label htmlFor="from-station" className="mb-1.5 block text-xs font-medium text-ink-secondary">
              From Station
            </label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                aria-hidden="true"
              />
              <input
                id="from-station"
                type="text"
                value={fromStation}
                onChange={(e) => setFromStation(e.target.value)}
                placeholder="Origin (e.g. NDLS)"
                className="h-11 w-full rounded-lg border border-surface-border bg-surface-elevated pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-secondary focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="to-station" className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Destination Station
            </label>
            <div className="relative">
              <MapPin
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                aria-hidden="true"
              />
              <input
                id="to-station"
                type="text"
                value={toStation}
                onChange={(e) => setToStation(e.target.value)}
                placeholder="Destination (e.g. BCT)"
                className="h-11 w-full rounded-lg border border-surface-border bg-surface-elevated pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-secondary focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="journey-date" className="mb-1.5 block text-xs font-medium text-ink-secondary">
              Journey Date
            </label>
            <div className="relative">
              <Calendar
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                aria-hidden="true"
              />
              <input
                id="journey-date"
                type="date"
                value={travelDate}
                onChange={(e) => setTravelDate(e.target.value)}
                className="h-11 w-full rounded-lg border border-surface-border bg-surface-elevated pl-9 pr-3 text-sm text-ink-primary focus:border-brand focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled
            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand px-5 text-sm font-semibold text-white opacity-60 cursor-not-allowed"
          >
            Find Trains (Demo)
          </button>
        </form>
      </Card>

      <EmptyState
        icon={Route}
        title="Route & Fare Engine Coming in Future Phase"
        description="Journey search, connecting train suggestions, seat availability, and fare breakdowns will be enabled once the backend railway services are built."
      />
    </div>
  );
}
