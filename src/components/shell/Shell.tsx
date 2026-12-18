import { ChevronRight, PanelLeft } from 'lucide-react';
import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useHotkeys } from '../../hooks/useHotkeys';
import { setSidebarCollapsed, useSettings } from '../../lib/settings';
import { toggleTheme } from '../../lib/themeMode';
import { ErrorBoundary } from '../ErrorBoundary';
import { MobileSidebar, Sidebar } from './Sidebar';
import { ThemeToggle } from './ThemeToggle';

/* The sidebar is a column from md up; below that it is a slide-over. */
const DESKTOP = '(min-width: 768px)';

interface ShellState {
  collapsed: boolean;
  mobileOpen: boolean;
  toggle: () => void;
}

const ShellContext = createContext<ShellState>({ collapsed: false, mobileOpen: false, toggle: () => {} });

/** Layout route: sidebar + a content column. Each page renders its own top bar. */
export function AppShell() {
  const { sidebarCollapsed } = useSettings();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setMobileOpen(false), [pathname]);

  // Shift+D flips light/dark anywhere (ignored while typing; no other shortcut uses D)
  useHotkeys({ D: (e) => e.shiftKey && toggleTheme() });

  const toggle = useCallback(() => {
    if (window.matchMedia(DESKTOP).matches) setSidebarCollapsed(!sidebarCollapsed);
    else setMobileOpen((o) => !o);
  }, [sidebarCollapsed]);

  const value = useMemo(() => ({ collapsed: sidebarCollapsed, mobileOpen, toggle }), [sidebarCollapsed, mobileOpen, toggle]);

  return (
    <ShellContext.Provider value={value}>
      <div className="flex min-h-screen">
        <Sidebar collapsed={sidebarCollapsed} />
        <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />
        <div className="min-w-0 flex-1">
          <ErrorBoundary resetKey={pathname}>
            <Outlet />
          </ErrorBoundary>
        </div>
      </div>
    </ShellContext.Provider>
  );
}

export interface Crumb {
  label: string;
  to?: string;
}

/**
 * Sticky top bar: sidebar toggle, `Home › …` breadcrumb, then page actions on
 * the right. On phones only the last crumb shows.
 */
export function ShellTopBar({ crumbs, after, children }: { crumbs: Crumb[]; after?: ReactNode; children?: ReactNode }) {
  const { collapsed, mobileOpen, toggle } = useContext(ShellContext);
  const all: Crumb[] = [{ label: 'Home', to: '/dashboard' }, ...crumbs];
  const desktop = typeof window !== 'undefined' && window.matchMedia(DESKTOP).matches;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-card/95 backdrop-blur">
      <div className="flex h-14 items-center gap-2 px-3 sm:gap-3 sm:px-5">
        <button
          type="button"
          onClick={toggle}
          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-muted hover:text-primary"
          aria-label="Toggle sidebar"
          aria-expanded={desktop ? !collapsed : mobileOpen}
          title="Toggle sidebar"
        >
          <PanelLeft size={17} aria-hidden />
        </button>
        <span className="h-5 w-px shrink-0 bg-line" aria-hidden />

        <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
          <ol className="flex min-w-0 items-center gap-1.5">
            {all.map((c, i) => {
              const last = i === all.length - 1;
              return (
                <Fragment key={`${c.label}-${i}`}>
                  {i > 0 && (
                    <li aria-hidden className="shrink-0 text-faint max-sm:hidden">
                      <ChevronRight size={14} />
                    </li>
                  )}
                  <li className={last ? 'min-w-0' : 'shrink-0 max-sm:hidden'}>
                    {last || !c.to ? (
                      <span
                        className={`block truncate ${last ? 'font-medium text-primary' : 'text-muted'}`}
                        aria-current={last ? 'page' : undefined}
                      >
                        {c.label}
                      </span>
                    ) : (
                      <Link to={c.to} className="text-muted transition-colors hover:text-primary">
                        {c.label}
                      </Link>
                    )}
                  </li>
                </Fragment>
              );
            })}
          </ol>
          {after}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-1.5">
          {children}
          {/* busy bars (the problem page) keep their title on phones; the menu has the switch there */}
          <ThemeToggle divider={!!children} className={children ? 'max-sm:hidden' : ''} />
        </div>
      </div>
    </header>
  );
}

/** Top bar + `<main>` with the standard page width and padding. */
export function PageFrame({ crumbs, actions, children }: { crumbs: Crumb[]; actions?: ReactNode; children: ReactNode }) {
  return (
    <>
      <ShellTopBar crumbs={crumbs}>{actions}</ShellTopBar>
      <main id="main" className="mx-auto w-full max-w-[1320px] px-4 pb-16 pt-6 sm:px-6">
        {children}
      </main>
    </>
  );
}
