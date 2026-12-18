import { useSyncExternalStore } from 'react';
import { setThemeSetting, settingsStore, type ThemeSetting } from './settings';

/**
 * Light / dark / system theme. The `dark` class on <html> switches every
 * colour token in index.css. index.html's boot script sets it before the
 * first paint (same rule as resolveTheme); this module keeps it in sync
 * afterwards, when the setting or the OS preference changes.
 */
export type ResolvedTheme = 'light' | 'dark';

export const DARK_QUERY = '(prefers-color-scheme: dark)';
const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

/** Mobile browser bar colour: the top bar's background in each theme. */
export const THEME_COLOR: Record<ResolvedTheme, string> = { light: '#FFFFFF', dark: '#1C1917' };

/** A saved Light or Dark wins; System follows the OS. */
export function resolveTheme(setting: ThemeSetting, systemPrefersDark: boolean): ResolvedTheme {
  if (setting === 'light' || setting === 'dark') return setting;
  return systemPrefersDark ? 'dark' : 'light';
}

const media = (q: string) => (typeof window !== 'undefined' && typeof window.matchMedia === 'function' ? window.matchMedia(q) : null);

export function systemPrefersDark(): boolean {
  return media(DARK_QUERY)?.matches ?? false;
}

/** The theme on screen right now (what the <html> class says). */
export function appliedTheme(): ResolvedTheme {
  return typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light';
}

const listeners = new Set<() => void>();
let fadeTimer: ReturnType<typeof setTimeout> | undefined;

/** Put `theme` on the page. With `animate`, colours fade for ~150 ms (not under reduced motion). */
export function applyTheme(theme: ResolvedTheme, { animate = false }: { animate?: boolean } = {}) {
  const root = document.documentElement;
  if (appliedTheme() !== theme || root.style.colorScheme !== theme) {
    if (animate && !media(REDUCED_MOTION_QUERY)?.matches) {
      root.classList.add('theme-transition');
      clearTimeout(fadeTimer);
      fadeTimer = setTimeout(() => root.classList.remove('theme-transition'), 220);
    }
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
  }
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', THEME_COLOR[theme]);
  listeners.forEach((l) => l());
}

let started = false;

/** Call once before the first render. Keeps the page in step with the setting and the OS. */
export function startThemeSync() {
  if (started) return;
  started = true;
  const current = () => resolveTheme(settingsStore.get().theme, systemPrefersDark());
  applyTheme(current()); // first load: no animation (the boot script already set it)
  let last = settingsStore.get().theme;
  settingsStore.subscribe(() => {
    const next = settingsStore.get().theme;
    if (next === last) return;
    last = next;
    applyTheme(current(), { animate: true });
  });
  media(DARK_QUERY)?.addEventListener('change', () => applyTheme(current(), { animate: true }));
}

/** Switch between light and dark (from whatever is showing now). */
export function toggleTheme() {
  setThemeSetting(appliedTheme() === 'dark' ? 'light' : 'dark');
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** Re-renders when the theme on screen changes. */
export function useResolvedTheme(): ResolvedTheme {
  return useSyncExternalStore(subscribe, appliedTheme, () => 'light');
}
