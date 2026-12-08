import {
  LayoutDashboard,
  Map,
  Search,
  Building2,
  TicketCheck,
  Route,
  Briefcase,
  Star,
  Bell,
  BarChart3,
  Settings,
  ShieldCheck,
} from 'lucide-react';

export const PRIMARY_NAV_ITEMS = [
  { path: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { path: '/map', label: 'Live Map', icon: Map },
  { path: '/trains', label: 'Search Trains', icon: Search },
  { path: '/stations', label: 'Stations', icon: Building2 },
  { path: '/pnr', label: 'PNR Status', icon: TicketCheck },
  { path: '/journey-planner', label: 'Journey Planner', icon: Route },
  { path: '/my-journeys', label: 'My Journeys', icon: Briefcase },
  { path: '/favourites', label: 'Favourites', icon: Star },
  { path: '/notifications', label: 'Notifications', icon: Bell },
  { path: '/insights', label: 'Railway Insights', icon: BarChart3 },
  { path: '/settings', label: 'Settings', icon: Settings },
];

export const ADMIN_ENTRY_ITEM = {
  path: '/settings#admin',
  label: 'Admin Portal',
  icon: ShieldCheck,
  badge: 'Future',
};
