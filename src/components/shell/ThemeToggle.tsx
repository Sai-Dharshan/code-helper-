import { Check, ChevronDown, Monitor, Moon, Sun, type LucideIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { setThemeSetting, useSettings, type ThemeSetting } from '../../lib/settings';
import { toggleTheme, useResolvedTheme } from '../../lib/themeMode';

export const THEME_OPTIONS: { id: ThemeSetting; label: string; icon: LucideIcon }[] = [
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
  { id: 'system', label: 'System', icon: Monitor },
];

const iconBtn =
  'inline-flex h-8 items-center justify-center rounded-md text-muted transition-colors hover:bg-muted hover:text-primary';

/**
 * Top-bar theme control: the sun/moon button flips light ↔ dark; the chevron
 * opens a small menu with Light / Dark / System. Shift+D also flips.
 */
export function ThemeToggle({ divider = false, className = '' }: { divider?: boolean; className?: string }) {
  const theme = useResolvedTheme();
  const { theme: setting } = useSettings();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dark = theme === 'dark';

  useEffect(() => {
    if (!open) return;
    const items = () => [...(root.current?.querySelectorAll<HTMLElement>('[role=menuitemradio]') ?? [])];
    (items().find((el) => el.getAttribute('aria-checked') === 'true') ?? items()[0])?.focus();
    const onDown = (e: MouseEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      const list = items();
      const i = list.indexOf(document.activeElement as HTMLElement);
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpen(false);
        trigger.current?.focus();
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        list[(i + (e.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length]?.focus();
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        list[e.key === 'Home' ? 0 : list.length - 1]?.focus();
      } else if (e.key === 'Tab') {
        setOpen(false);
      }
    };
    window.addEventListener('mousedown', onDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const choose = (id: ThemeSetting) => {
    setThemeSetting(id);
    setOpen(false);
    trigger.current?.focus();
  };

  return (
    <div ref={root} data-theme-control className={`relative flex items-center ${className}`}>
      {divider && <span className="mr-1 h-5 w-px bg-line sm:mr-1.5" aria-hidden />}
      <button
        type="button"
        onClick={toggleTheme}
        className={`${iconBtn} w-8`}
        aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={`${dark ? 'Light' : 'Dark'} theme  (Shift+D)`}
      >
        {dark ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
      </button>
      <button
        ref={trigger}
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`${iconBtn} w-5 max-sm:hidden`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Theme options"
        title="Theme options"
      >
        <ChevronDown size={13} aria-hidden />
      </button>
      {open && (
        <div role="menu" aria-label="Theme" className="absolute right-0 top-10 z-40 w-44 animate-fade-in rounded-xl border border-line bg-card p-1.5 shadow-lg">
          {THEME_OPTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="menuitemradio"
              aria-checked={setting === id}
              onClick={() => choose(id)}
              className="flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-body hover:bg-subtle hover:text-primary focus-visible:bg-subtle"
            >
              <Icon size={15} aria-hidden />
              <span className="flex-1">{label}</span>
              {setting === id && <Check size={14} className="text-primary" aria-hidden />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
