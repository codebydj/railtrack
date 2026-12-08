import { useEffect, useRef } from 'react';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { ADMIN_ENTRY_ITEM, PRIMARY_NAV_ITEMS } from '../../config/navigation';
import { BrandLogo } from '../common/BrandLogo';

function SidebarNavList({ collapsed, onNavigate }) {
  const AdminIcon = ADMIN_ENTRY_ITEM.icon;

  return (
    <nav aria-label="Primary navigation" className="flex flex-1 flex-col justify-between gap-4 overflow-y-auto px-3 py-4">
      <ul className="space-y-1">
        {PRIMARY_NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.end}
                onClick={onNavigate}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-brand/10 text-brand font-semibold'
                      : 'text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary'
                  } ${collapsed ? 'justify-center px-2' : ''}`
                }
              >
                {({ isActive }) => (
                  <>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-brand"
                      />
                    )}
                    <Icon className="h-4.5 w-4.5 h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            </li>
          );
        })}
      </ul>

      <div className="border-t border-surface-border pt-3">
        <NavLink
          to={ADMIN_ENTRY_ITEM.path}
          onClick={onNavigate}
          title={collapsed ? `${ADMIN_ENTRY_ITEM.label} (${ADMIN_ENTRY_ITEM.badge})` : undefined}
          className={`flex items-center justify-between gap-2 rounded-lg px-3 py-2 text-xs font-medium text-ink-secondary transition-colors hover:bg-surface-elevated hover:text-ink-primary ${
            collapsed ? 'justify-center px-2' : ''
          }`}
        >
          <span className="flex items-center gap-2.5">
            <AdminIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
            {!collapsed && <span>{ADMIN_ENTRY_ITEM.label}</span>}
          </span>
          {!collapsed && (
            <span className="rounded bg-surface-elevated px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-ink-secondary border border-surface-border">
              {ADMIN_ENTRY_ITEM.badge}
            </span>
          )}
        </NavLink>
      </div>
    </nav>
  );
}

export function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (mobileOpen && !dialog.open) {
      dialog.showModal();
    } else if (!mobileOpen && dialog.open) {
      dialog.close();
    }
  }, [mobileOpen]);

  const handleDialogClick = (event) => {
    if (event.target === dialogRef.current) {
      onCloseMobile();
    }
  };

  const handleDialogCancel = (event) => {
    event.preventDefault();
    onCloseMobile();
  };

  return (
    <>
      {/* Desktop collapsible sidebar (fixed to viewport on scroll) */}
      <aside
        className={`hidden lg:sticky lg:top-0 lg:flex lg:h-screen lg:flex-col lg:shrink-0 border-r border-surface-border bg-surface-card transition-[width] duration-200 ${
          collapsed ? 'w-[72px]' : 'w-64'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-surface-border px-4">
          <BrandLogo collapsed={collapsed} />
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="flex h-7 w-7 items-center justify-center rounded-md border border-surface-border bg-surface-elevated text-ink-secondary hover:text-ink-primary"
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
        <SidebarNavList collapsed={collapsed} />
      </aside>

      {/* Mobile accessible modal drawer */}
      <dialog
        ref={dialogRef}
        id="mobile-nav-drawer"
        aria-label="Mobile navigation drawer"
        onClick={handleDialogClick}
        onCancel={handleDialogCancel}
        className="mobile-drawer lg:hidden"
      >
        <div className="flex h-full w-72 max-w-[82dvw] flex-col border-r border-surface-border bg-surface-card shadow-xl">
          <div className="flex h-16 items-center justify-between border-b border-surface-border px-4">
            <BrandLogo />
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-border text-ink-secondary hover:bg-surface-elevated hover:text-ink-primary"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <SidebarNavList collapsed={false} onNavigate={onCloseMobile} />
        </div>
      </dialog>
    </>
  );
}
