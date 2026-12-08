import { Menu, Moon, Search, Sun, UserCircle2 } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useTheme } from '../../hooks/useTheme';
import { ConnectionStatusPill } from '../common/ConnectionStatusPill';
import { BrandLogo } from '../common/BrandLogo';

export function Topbar({ mobileMenuOpen, onOpenMobileMenu }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleGlobalSearchSubmit = (event) => {
    event.preventDefault();
    navigate('/trains');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-surface-border bg-surface-card/95 px-4 backdrop-blur-sm sm:px-6">
      {/* Left: Mobile menu trigger & brand */}
      <div className="flex items-center gap-3 lg:hidden">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-nav-drawer"
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-border bg-surface-elevated text-ink-primary"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>
        <Link to="/" className="sm:inline-flex">
          <BrandLogo />
        </Link>
      </div>

      {/* Center / Left: Global train search placeholder */}
      <form
        onSubmit={handleGlobalSearchSubmit}
        className="hidden flex-1 max-w-md md:flex items-center"
      >
        <div className="relative w-full">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-secondary"
            aria-hidden="true"
          />
          <input
            type="search"
            aria-label="Global train search placeholder"
            placeholder="Search train number or name (Phase 2)..."
            className="h-9 w-full rounded-lg border border-surface-border bg-surface-elevated pl-9 pr-3 text-sm text-ink-primary placeholder:text-ink-secondary focus:border-brand focus:outline-none"
          />
        </div>
      </form>

      {/* Right: Connection status, theme toggle, user profile/settings */}
      <div className="flex items-center gap-2 sm:gap-3 ml-auto">
        <div className="hidden sm:block">
          <ConnectionStatusPill />
        </div>
        <div className="sm:hidden">
          <ConnectionStatusPill compact />
        </div>

        <button
          type="button"
          onClick={toggleTheme}
          aria-label={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={resolvedTheme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-surface-border bg-surface-elevated text-ink-secondary transition-colors hover:text-ink-primary"
        >
          {resolvedTheme === 'dark' ? (
            <Sun className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Moon className="h-4 w-4" aria-hidden="true" />
          )}
        </button>

        <Link
          to="/settings"
          aria-label="User profile and settings"
          className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface-elevated px-2.5 py-1.5 text-xs font-medium text-ink-primary transition-colors hover:border-brand/40"
        >
          <UserCircle2 className="h-4 w-4 text-brand" aria-hidden="true" />
          <span className="hidden sm:inline">Traveller</span>
        </Link>
      </div>
    </header>
  );
}
