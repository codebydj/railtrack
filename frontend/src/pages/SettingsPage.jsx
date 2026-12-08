import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronDown, Globe, Info, Monitor, Moon, ShieldCheck, Sun } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { useTheme } from '../hooks/useTheme';
import { useSystemStatus } from '../hooks/useSystemStatus';
import { API_CONFIG, APP_INFO, VERSION_HISTORY } from '../config/api';

export function SettingsPage() {
  const { theme, systemTheme, setTheme } = useTheme();
  const { status, healthData } = useSystemStatus();
  const [showVersions, setShowVersions] = useState(false);

  const themeOptions = [
    {
      id: 'light',
      label: 'Light',
      description: 'Clean high-clarity daylight interface (default).',
      icon: Sun,
    },
    {
      id: 'dark',
      label: 'Dark',
      description: 'Low-glare slate navy interface for night travel.',
      icon: Moon,
    },
    {
      id: 'system',
      label: `System (Currently ${systemTheme})`,
      description: 'Automatically matches your device color scheme.',
      icon: Monitor,
    },
  ];

  const apiLabel =
    status === 'connected' ? 'Connected' : status === 'connecting' ? 'Connecting' : 'Unavailable';
  const firebaseLabel = healthData?.services?.firebase || (status === 'unavailable' ? 'unavailable' : 'unknown');

  return (
    <div className="space-y-6">
      <PageHeader
        title="Settings"
        description="Customize appearance, language preferences, and view application diagnostics."
      />

      {/* Theme & Appearance */}
      <Card padding="p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-ink-primary">Theme & Appearance</h2>
          <p className="mt-1 text-sm text-ink-secondary">
            Your preference is saved locally and applied immediately without page reload.
          </p>
        </div>

        <div className="grid gap-3.5 sm:grid-cols-3" role="radiogroup" aria-label="Theme selection">
          {themeOptions.map((option) => {
            const Icon = option.icon;
            const selected = theme === option.id;
            return (
              <motion.button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={selected}
                whileTap={{ scale: 0.985 }}
                transition={{ duration: 0.12 }}
                onClick={() => setTheme(option.id)}
                className={`relative flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                  selected
                    ? 'border-brand bg-brand/8 ring-1 ring-brand dark:bg-brand/15'
                    : 'border-surface-border bg-surface-elevated hover:border-brand/45'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2">
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                      selected
                        ? 'bg-brand text-white'
                        : 'bg-surface-card text-ink-secondary border border-surface-border'
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 h-[18px] w-[18px]" aria-hidden="true" />
                  </div>
                  {selected && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.15 }}
                    >
                      <Badge variant="info">
                        <Check className="h-3 w-3" aria-hidden="true" />
                        Active
                      </Badge>
                    </motion.span>
                  )}
                </div>
                <span className="mt-3.5 text-sm font-semibold text-ink-primary">
                  {option.label}
                </span>
                <span className="mt-1 text-xs leading-relaxed text-ink-secondary">
                  {option.description}
                </span>
              </motion.button>
            );
          })}
        </div>
      </Card>

      {/* Language Preference Placeholder */}
      <Card padding="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand/10 text-brand">
              <Globe className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-ink-primary">Language Preference</h2>
                <Badge variant="neutral">Coming Soon</Badge>
              </div>
              <p className="mt-1 text-sm text-ink-secondary">
                Multi-language support (English, Hindi, and regional languages) is planned for a
                future phase.
              </p>
            </div>
          </div>

          <select
            aria-label="Language preference (disabled in Part 1)"
            disabled
            defaultValue="en"
            className="h-10 shrink-0 rounded-lg border border-surface-border bg-surface-elevated px-3.5 text-sm font-medium text-ink-secondary cursor-not-allowed"
          >
            <option value="en">English (Default)</option>
            <option value="hi">Hindi (Coming Soon)</option>
          </select>
        </div>
      </Card>

      {/* Application Information */}
      <Card padding="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Info className="h-4 w-4 text-brand" aria-hidden="true" />
          <h2 className="text-base font-semibold text-ink-primary">Application Information</h2>
        </div>
        <dl className="grid gap-3.5 text-xs sm:grid-cols-2">
          <div className="rounded-lg border border-surface-border bg-surface-elevated p-4">
            <dt className="font-medium text-ink-secondary">Application</dt>
            <dd className="mt-1.5 text-sm font-semibold text-ink-primary">
              {APP_INFO.name} v{APP_INFO.version}
            </dd>
          </div>
          <div className="rounded-lg border border-surface-border bg-surface-elevated p-4">
            <dt className="font-medium text-ink-secondary">Current Milestone</dt>
            <dd className="mt-1.5 text-sm font-semibold text-ink-primary">{APP_INFO.phase}</dd>
          </div>
          <div className="rounded-lg border border-surface-border bg-surface-elevated p-4">
            <dt className="font-medium text-ink-secondary">Configured API Base URL</dt>
            <dd className="mt-1.5 font-mono text-xs text-ink-primary break-all">
              {API_CONFIG.baseURL}
            </dd>
          </div>
          <div className="rounded-lg border border-surface-border bg-surface-elevated p-4">
            <dt className="font-medium text-ink-secondary">Backend & Firebase Status</dt>
            <dd className="mt-1.5 text-sm font-semibold text-ink-primary">
              API: {apiLabel} · Firebase: {firebaseLabel}
            </dd>
          </div>
        </dl>
      </Card>

      {/* Admin Portal Entry Point Placeholder */}
      <Card id="admin" padding="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-elevated text-ink-secondary">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm font-semibold text-ink-primary">Admin Portal</h2>
                <Badge variant="info">Future Feature</Badge>
              </div>
              <p className="mt-1 text-sm text-ink-secondary">
                Provider management, API quota monitoring, and railway dataset tools will be added
                in a later phase.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled
            aria-disabled="true"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-surface-border bg-surface-elevated px-4 text-xs font-semibold text-ink-secondary cursor-not-allowed"
          >
            Available in Future Phase
          </button>
        </div>
      </Card>

      {/* Version History & Features Added (Collapsible + Fixed Height) */}
      <Card padding="p-6">
        <button
          type="button"
          onClick={() => setShowVersions((prev) => !prev)}
          aria-expanded={showVersions}
          aria-controls="version-history-panel"
          className="flex w-full items-center justify-between gap-3 text-left"
        >
          <div>
            <h2 className="text-base font-semibold text-ink-primary">
              Version History & Features Added
            </h2>
            <p className="mt-1 text-sm text-ink-secondary">
              Incremental milestones and capabilities delivered in RailTrack.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <Badge variant="info">v{APP_INFO.version}</Badge>
            <ChevronDown
              className={`h-4 w-4 text-ink-secondary transition-transform duration-200 ${
                showVersions ? 'rotate-180' : ''
              }`}
              aria-hidden="true"
            />
          </div>
        </button>

        {showVersions && (
          <div
            id="version-history-panel"
            className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1"
          >
            {VERSION_HISTORY.map((release) => (
              <div
                key={release.version}
                className="rounded-lg border border-surface-border bg-surface-elevated p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-ink-primary">{release.title}</h3>
                  <Badge variant={release.version === APP_INFO.version ? 'success' : 'neutral'}>
                    v{release.version}
                  </Badge>
                </div>
                <ul className="mt-2.5 list-disc space-y-1 pl-5 text-xs leading-relaxed text-ink-secondary">
                  {release.features.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
