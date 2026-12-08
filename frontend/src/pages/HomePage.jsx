import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Building2,
  Clock,
  Compass,
  Database,
  Map,
  RefreshCw,
  Route,
  Search,
  Server,
  Star,
  TicketCheck,
  TrainFront,
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useSystemStatus } from '../hooks/useSystemStatus';
import { APP_INFO } from '../config/api';

const QUICK_FEATURES = [
  {
    title: 'Live Train Map',
    description: 'India-wide interactive map workspace prepared for Leaflet integration.',
    to: '/map',
    icon: Map,
  },
  {
    title: 'Search Trains',
    description: 'Look up trains by number or name across Indian Railways.',
    to: '/trains',
    icon: Search,
  },
  {
    title: 'Station Boards',
    description: 'Check station details, platforms, and live arrival boards.',
    to: '/stations',
    icon: Building2,
  },
  {
    title: 'PNR Status',
    description: 'Track reservation status and coach allocation updates.',
    to: '/pnr',
    icon: TicketCheck,
  },
  {
    title: 'Journey Planner',
    description: 'Plan end-to-end rail routes between origin and destination.',
    to: '/journey-planner',
    icon: Route,
  },
  {
    title: 'Railway Insights',
    description: 'Explore corridor punctuality and network analytics.',
    to: '/insights',
    icon: BarChart3,
  },
];

const FIREBASE_LABELS = {
  connected: { label: 'Connected', variant: 'success' },
  not_configured: { label: 'Not Configured', variant: 'warning' },
  unavailable: { label: 'Unavailable', variant: 'danger' },
  configuration_error: { label: 'Config Error', variant: 'danger' },
};

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchNotice, setSearchNotice] = useState(false);
  const { status, healthData, error, lastChecked, refreshHealth } = useSystemStatus();

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setSearchNotice(true);
  };

  const apiBadgeVariant =
    status === 'connected' ? 'success' : status === 'connecting' ? 'warning' : 'danger';

  const firebaseState = healthData?.services?.firebase || (status === 'unavailable' ? 'unavailable' : 'unknown');
  const firebaseMeta = FIREBASE_LABELS[firebaseState] || {
    label: firebaseState,
    variant: 'neutral',
  };

  return (
    <div className="space-y-8">
      {/* Welcome & Prominent Train Search Hero */}
      <Card
        className="border-navy-light bg-navy text-white shadow-md dark:border-surface-border dark:bg-[#0D182C]"
        padding="p-6 sm:p-8"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-2xl space-y-2.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center rounded-full border border-blue-400/35 bg-blue-500/20 px-2.5 py-0.5 text-xs font-medium text-blue-100">
                {APP_INFO.phase}
              </span>
              <span className="text-xs font-medium text-slate-300">Map-First Railway Platform</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome to RailTrack
            </h1>
            <p className="text-sm leading-relaxed text-slate-200 sm:text-base">
              Your modern Indian Railway tracking and travel companion. Part 1 establishes the core
              application shell, theme system, and Express + Firebase backend foundation.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3 pt-1">
            <Link
              to="/map"
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover focus-visible:outline-white"
            >
              <Compass className="h-4 w-4" aria-hidden="true" />
              Open Live Map
            </Link>
            <Link
              to="/settings"
              className="inline-flex items-center gap-2 rounded-lg border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/20"
            >
              Preferences
            </Link>
          </div>
        </div>

        {/* Prominent Primary Train Search Bar */}
        <form onSubmit={handleSearchSubmit} className="mt-7">
          <label
            htmlFor="dashboard-train-search"
            className="mb-2 block text-xs font-semibold uppercase tracking-wider text-slate-300"
          >
            Quick Train Lookup
          </label>
          <div className="flex flex-col gap-2.5 rounded-xl bg-white p-2 shadow-lg dark:border dark:border-white/15 dark:bg-[#17243C] sm:flex-row sm:items-center">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
                aria-hidden="true"
              />
              <input
                id="dashboard-train-search"
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (searchNotice) setSearchNotice(false);
                }}
                placeholder="Enter train number or name (e.g., 12951 Rajdhani Express)..."
                className="h-11 w-full rounded-lg bg-transparent pl-10 pr-4 text-sm text-ink-primary placeholder:text-ink-secondary focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-brand px-5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-brand-hover"
            >
              Search Train
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
          {searchNotice && (
            <p className="mt-3 rounded-lg border border-amber-400/30 bg-amber-500/15 px-3 py-2 text-xs text-amber-100">
              Live train search will be connected to railway data providers in a future phase. No
              mock results are displayed in Part 1.
            </p>
          )}
        </form>
      </Card>

      {/* Quick-Access Feature Cards */}
      <section aria-labelledby="quick-access-heading">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 id="quick-access-heading" className="text-base font-semibold text-ink-primary">
              Quick Access
            </h2>
            <p className="text-xs text-ink-secondary">Jump directly to core RailTrack modules</p>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {QUICK_FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={feature.to}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.15, ease: 'easeOut' }}
              >
                <Link
                  to={feature.to}
                  className="group block h-full rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
                >
                  <Card className="flex h-full flex-col justify-between transition-colors group-hover:border-brand/50 group-hover:shadow-md">
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand transition-colors group-hover:bg-brand group-hover:text-white">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <h3 className="text-sm font-semibold text-ink-primary group-hover:text-brand">
                            {feature.title}
                          </h3>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 text-ink-secondary transition-transform group-hover:translate-x-0.5 group-hover:text-brand"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </Card>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Placeholders & System Status Three-Column Grid */}
      <section aria-label="Activity and system status" className="grid gap-4 lg:grid-cols-3">
        {/* Recently Viewed Trains Placeholder */}
        <Card className="flex h-full flex-col justify-between" padding="p-5 sm:p-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-brand" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-ink-primary">Recently Viewed Trains</h2>
              </div>
              <Badge>Empty</Badge>
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Trains you inspect will appear here for quick one-tap access once train search and
              running status are enabled in future phases.
            </p>
          </div>

          <div className="mt-5 flex flex-col items-center justify-center rounded-lg border border-dashed border-surface-border bg-surface-elevated px-4 py-6 text-center">
            <TrainFront className="mb-2 h-5 w-5 text-ink-secondary" aria-hidden="true" />
            <p className="text-xs font-medium text-ink-primary">No recently viewed trains</p>
            <p className="mt-0.5 text-[11px] text-ink-secondary">
              Search history will populate in Phase 2
            </p>
          </div>
        </Card>

        {/* Favourite Trains & Journey Shortcuts Placeholder */}
        <Card className="flex h-full flex-col justify-between" padding="p-5 sm:p-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-status-warning" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-ink-primary">Favourites & Shortcuts</h2>
              </div>
              <Link to="/favourites" className="text-xs font-medium text-brand hover:underline">
                View all
              </Link>
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Pin frequent trains and daily commute routes here for instant departure and delay
              checks.
            </p>
          </div>

          <div className="mt-5 space-y-3">
            <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-surface-border bg-surface-elevated px-4 py-4 text-center">
              <Star className="mb-1.5 h-5 w-5 text-ink-secondary" aria-hidden="true" />
              <p className="text-xs font-medium text-ink-primary">No pinned favourites yet</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Link
                to="/my-journeys"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-surface-border bg-surface-elevated px-3 py-2 text-xs font-medium text-ink-primary transition-colors hover:border-brand/50 hover:text-brand"
              >
                My Journeys
              </Link>
              <Link
                to="/journey-planner"
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-surface-border bg-surface-elevated px-3 py-2 text-xs font-medium text-ink-primary transition-colors hover:border-brand/50 hover:text-brand"
              >
                Plan a Trip
              </Link>
            </div>
          </div>
        </Card>

        {/* Application Status Panel */}
        <Card className="flex h-full flex-col justify-between" padding="p-5 sm:p-6">
          <div>
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-brand" aria-hidden="true" />
                <h2 className="text-sm font-semibold text-ink-primary">Application Status</h2>
              </div>
              <button
                type="button"
                onClick={refreshHealth}
                className="inline-flex items-center gap-1.5 rounded-md border border-surface-border bg-surface-elevated px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-brand/40 hover:text-ink-primary"
              >
                <RefreshCw
                  className={`h-3 w-3 ${status === 'connecting' ? 'animate-spin' : ''}`}
                  aria-hidden="true"
                />
                Refresh
              </button>
            </div>

            <dl className="divide-y divide-surface-border text-xs">
              <div className="flex items-center justify-between py-2.5">
                <dt className="flex items-center gap-2 text-ink-secondary">
                  <Server className="h-3.5 w-3.5" aria-hidden="true" />
                  Backend API
                </dt>
                <dd>
                  <Badge variant={apiBadgeVariant}>
                    {status === 'connected'
                      ? 'Connected'
                      : status === 'connecting'
                      ? 'Connecting'
                      : 'Unavailable'}
                  </Badge>
                </dd>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <dt className="flex items-center gap-2 text-ink-secondary">
                  <Database className="h-3.5 w-3.5" aria-hidden="true" />
                  Firebase Firestore
                </dt>
                <dd>
                  <Badge variant={firebaseMeta.variant}>{firebaseMeta.label}</Badge>
                </dd>
              </div>

              <div className="flex items-center justify-between py-2.5">
                <dt className="text-ink-secondary">Environment</dt>
                <dd className="font-medium capitalize text-ink-primary">
                  {healthData?.environment || 'unknown'}
                </dd>
              </div>

              {lastChecked && (
                <div className="flex items-center justify-between pt-2.5">
                  <dt className="text-ink-secondary">Last checked</dt>
                  <dd className="font-medium text-ink-secondary">
                    {new Date(lastChecked).toLocaleTimeString()}
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {error && (
            <p className="mt-3 rounded-lg border border-red-500/25 bg-red-500/10 p-2.5 text-xs text-red-700 dark:text-red-300">
              {error}
            </p>
          )}
        </Card>
      </section>
    </div>
  );
}
