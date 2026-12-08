import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Map, Search, TicketCheck, Settings } from 'lucide-react';

const MOBILE_TABS = [
  { path: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { path: '/map', label: 'Live Map', icon: Map },
  { path: '/trains', label: 'Trains', icon: Search },
  { path: '/pnr', label: 'PNR', icon: TicketCheck },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export function MobileBottomNav() {
  return (
    <nav
      aria-label="Mobile quick navigation"
      className="fixed inset-x-0 bottom-0 z-20 flex h-16 items-center justify-around border-t border-surface-border bg-surface-card/95 px-2 backdrop-blur-sm lg:hidden"
    >
      {MOBILE_TABS.map((tab) => {
        const Icon = tab.icon;
        return (
          <NavLink
            key={tab.path}
            to={tab.path}
            end={tab.end}
            className={({ isActive }) =>
              `flex min-w-[56px] flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium transition-colors ${
                isActive ? 'text-brand font-semibold' : 'text-ink-secondary hover:text-ink-primary'
              }`
            }
          >
            <Icon className="h-5 w-5" aria-hidden="true" />
            <span>{tab.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );
}
