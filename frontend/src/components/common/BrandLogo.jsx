import { TrainFront } from 'lucide-react';

export function BrandLogo({ collapsed = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-navy text-white shadow-sm dark:bg-brand">
        <TrainFront className="h-5 w-5" aria-hidden="true" />
      </div>
      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span className="text-base font-bold tracking-tight text-ink-primary">RailTrack</span>
          <span className="text-[11px] font-medium text-ink-secondary">Indian Railways</span>
        </div>
      )}
    </div>
  );
}
