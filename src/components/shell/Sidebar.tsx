import { LayoutDashboard, ListChecks, Map as MapIcon, Settings, Shapes, X, type LucideIcon } from 'lucide-react';
import { useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { SITE_NAME } from '../../config';
import { useModal } from '../../hooks/useModal';
import { initials, useSettings } from '../../lib/settings';

const NAV: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/problems', label: 'Problems', icon: ListChecks },
  { to: '/topics', label: 'Topics', icon: Shapes },
];

function NavItem({ to, label, icon: Icon, collapsed }: { to: string; label: string; icon: LucideIcon; collapsed: boolean }) {
  return (
    <NavLink
      to={to}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        `flex h-10 items-center gap-3 rounded-lg text-sm font-medium transition-colors ${collapsed ? 'justify-center px-0' : 'px-3'} ${
          isActive ? 'bg-teal-700 text-white shadow-sm' : 'text-stone-600 hover:bg-stone-100 hover:text-ink'
        }`
      }
    >
      <Icon size={18} aria-hidden className="shrink-0" />
      <span className={collapsed ? 'sr-only' : 'truncate'}>{label}</span>
    </NavLink>
  );
}

function SidebarBody({ collapsed, onClose }: { collapsed: boolean; onClose?: () => void }) {
  const { displayName } = useSettings();
  const name = displayName.trim();

  return (
    <div className="flex h-full flex-col">
      <div className={`flex h-14 shrink-0 items-center gap-2.5 border-b border-line ${collapsed ? 'justify-center' : 'px-4'}`}>
        <Link to="/dashboard" className="flex min-w-0 items-center gap-2.5 rounded-md" aria-label={collapsed ? SITE_NAME : undefined}>
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-ink text-white">
            <MapIcon size={16} aria-hidden />
          </span>
          {!collapsed && <span className="truncate text-[15px] font-semibold tracking-tight">{SITE_NAME}</span>}
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="ml-auto inline-flex h-8 w-8 items-center justify-center rounded-md text-stone-500 hover:bg-stone-100 hover:text-ink"
            aria-label="Close menu"
          >
            <X size={17} aria-hidden />
          </button>
        )}
      </div>

      <div className={`pt-4 ${collapsed ? 'px-2.5' : 'px-3'}`}>
        <Link
          to="/settings"
          title={collapsed ? name || 'Add your name' : undefined}
          className={`flex items-center gap-2.5 rounded-xl border border-teal-100 bg-teal-50/70 transition-colors hover:border-teal-200 ${
            collapsed ? 'justify-center p-1.5' : 'px-2.5 py-2'
          }`}
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-xs font-semibold text-white" aria-hidden>
            {initials(name)}
          </span>
          <span className={collapsed ? 'sr-only' : 'min-w-0'}>
            <span className="block truncate text-sm font-medium text-ink">{name || 'Guest'}</span>
            <span className="block truncate text-[11px] text-stone-500">{name ? 'Your profile' : 'Add your name'}</span>
          </span>
        </Link>
      </div>

      <nav aria-label="Main" className={`mt-4 flex flex-1 flex-col ${collapsed ? 'px-2.5' : 'px-3'}`}>
        <ul className="space-y-1">
          {NAV.map((n) => (
            <li key={n.to}>
              <NavItem {...n} collapsed={collapsed} />
            </li>
          ))}
        </ul>
        <div className="mt-auto border-t border-line py-3">
          <NavItem to="/settings" label="Settings" icon={Settings} collapsed={collapsed} />
        </div>
      </nav>
    </div>
  );
}

/** Desktop column (md and up). Collapsed it shows icons only. */
export function Sidebar({ collapsed }: { collapsed: boolean }) {
  return (
    <aside
      aria-label="Sidebar"
      className={`sticky top-0 h-screen shrink-0 border-r border-line bg-white transition-[width] duration-200 max-md:hidden ${
        collapsed ? 'w-[68px]' : 'w-52'
      }`}
    >
      <SidebarBody collapsed={collapsed} />
    </aside>
  );
}

/** Phones: the same sidebar as a slide-over from the left. */
export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null);
  useModal(panel, open, onClose);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 md:hidden">
      <div className="absolute inset-0 animate-fade-in bg-stone-900/30" onClick={onClose} aria-hidden />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Menu"
        className="absolute inset-y-0 left-0 w-64 max-w-[85vw] animate-slide-in-left border-r border-line bg-white shadow-xl"
      >
        <SidebarBody collapsed={false} onClose={onClose} />
      </div>
    </div>
  );
}
