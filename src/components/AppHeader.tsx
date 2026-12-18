import { Map as MapIcon } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { SITE_NAME } from '../config';
import { SettingsMenu } from './SettingsMenu';

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-md px-3 py-1.5 text-sm transition-colors ${isActive ? 'bg-stone-100 font-medium text-ink' : 'text-stone-500 hover:text-ink'}`;

export function AppHeader() {
  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-14 w-full max-w-[1320px] items-center gap-6 px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 rounded-md">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-white">
            <MapIcon size={15} aria-hidden />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">{SITE_NAME}</span>
        </Link>
        <nav className="flex items-center gap-1" aria-label="Main">
          <NavLink to="/" end className={navClass}>
            Problems
          </NavLink>
          <NavLink to="/topics" className={navClass}>
            Topics
          </NavLink>
        </nav>
        <div className="ml-auto">
          <SettingsMenu />
        </div>
      </div>
    </header>
  );
}
