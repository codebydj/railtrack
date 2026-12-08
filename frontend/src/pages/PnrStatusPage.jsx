import { useState } from 'react';
import { TicketCheck } from 'lucide-react';
import { PageHeader } from '../components/ui/PageHeader';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';
import { Badge } from '../components/ui/Badge';

export function PnrStatusPage() {
  const [pnr, setPnr] = useState('');

  const handleChange = (event) => {
    const digitsOnly = event.target.value.replace(/\D/g, '').slice(0, 10);
    setPnr(digitsOnly);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="PNR Status"
        description="Check current booking status, coach, and berth details for a 10-digit PNR."
        badge={<Badge variant="neutral">Future Phase</Badge>}
      />

      <Card>
        <form onSubmit={(e) => e.preventDefault()} className="flex flex-col gap-3 sm:flex-row">
          <div className="flex-1">
            <label htmlFor="pnr-input" className="sr-only">
              10-digit PNR number
            </label>
            <input
              id="pnr-input"
              type="text"
              inputMode="numeric"
              value={pnr}
              onChange={handleChange}
              placeholder="Enter 10-digit PNR number"
              className="h-11 w-full rounded-lg border border-surface-border bg-surface-elevated px-4 text-sm tracking-wider text-ink-primary placeholder:text-ink-secondary focus:border-brand focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled
            className="inline-flex h-11 items-center justify-center rounded-lg bg-brand px-5 text-sm font-semibold text-white opacity-60 cursor-not-allowed"
          >
            Check PNR (Disabled)
          </button>
        </form>
        <p className="mt-2.5 text-xs text-ink-secondary">
          PNR lookup requests are disabled in Part 1 until the railway API provider layer is
          implemented.
        </p>
      </Card>

      <EmptyState
        icon={TicketCheck}
        title="PNR Lookup Not Yet Connected"
        description="Once railway provider APIs are integrated, you will be able to check live PNR confirmation status and save trips to My Journeys."
      />
    </div>
  );
}
