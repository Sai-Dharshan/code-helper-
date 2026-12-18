import { STORAGE_KEY } from '../config';
import { clearCachedProfile } from './platforms/client';
import { PLATFORM_ORDER, PLATFORMS, type PlatformId } from './platforms/meta';
import { createStore } from './store';

/**
 * User settings in localStorage (`dsa-atlas:v1:settings`):
 *   { v: 1, displayName, accounts: { leetcode?: { username, connectedAt } , ... }, sidebarCollapsed, theme }
 */
export interface AccountLink {
  username: string;
  connectedAt: number;
  verified?: boolean;
}

/** Light, dark, or follow the operating system. */
export type ThemeSetting = 'light' | 'dark' | 'system';
export const THEME_SETTINGS: readonly ThemeSetting[] = ['light', 'dark', 'system'];

export interface Settings {
  v: 1;
  displayName: string;
  accounts: Partial<Record<PlatformId, AccountLink>>;
  sidebarCollapsed: boolean;
  theme: ThemeSetting;
}

const EMPTY: Settings = { v: 1, displayName: '', accounts: {}, sidebarCollapsed: false, theme: 'system' };

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

export function parseSettings(raw: unknown): Settings | null {
  if (!isObject(raw) || raw.v !== 1) return null;
  const accounts: Settings['accounts'] = {};
  if (isObject(raw.accounts)) {
    for (const id of PLATFORM_ORDER) {
      const a = raw.accounts[id];
      if (isObject(a) && typeof a.username === 'string' && PLATFORMS[id].usernamePattern.test(a.username)) {
        accounts[id] = { username: a.username, connectedAt: typeof a.connectedAt === 'number' ? a.connectedAt : 0, verified: a.verified === true };
      }
    }
  }
  return {
    v: 1,
    displayName: typeof raw.displayName === 'string' ? raw.displayName.slice(0, 40) : '',
    accounts,
    sidebarCollapsed: raw.sidebarCollapsed === true,
    theme: THEME_SETTINGS.includes(raw.theme as ThemeSetting) ? (raw.theme as ThemeSetting) : 'system',
  };
}

export const settingsStore = createStore<Settings>(`${STORAGE_KEY}:settings`, EMPTY, parseSettings);
export const useSettings = settingsStore.use;

export function setDisplayName(name: string) {
  settingsStore.update((s) => ({ ...s, displayName: name.slice(0, 40) }));
}

export function setThemeSetting(theme: ThemeSetting) {
  settingsStore.update((s) => ({ ...s, theme }));
}

export function setSidebarCollapsed(collapsed: boolean) {
  settingsStore.update((s) => ({ ...s, sidebarCollapsed: collapsed }));
}

/** Returns an error message, or null when the username was saved. */
export function connectAccount(id: PlatformId, username: string): string | null {
  const name = username.trim();
  if (!PLATFORMS[id].usernamePattern.test(name)) return `Usernames are ${PLATFORMS[id].usernameHint}.`;
  const previous = settingsStore.get().accounts[id]?.username;
  if (previous?.toLowerCase() !== name.toLowerCase()) clearCachedProfile(id);
  settingsStore.update((s) => ({ ...s, accounts: { ...s.accounts, [id]: { username: name, connectedAt: Date.now() } } }));
  return null;
}

/** Forget the username and its cached stats. */
export function disconnectAccount(id: PlatformId) {
  clearCachedProfile(id);
  settingsStore.update((s) => {
    const accounts = { ...s.accounts };
    delete accounts[id];
    return { ...s, accounts };
  });
}

/** "Sai Dharshan V" → "SD"; empty → "?" */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return '?';
  return (parts[0][0] + (parts.length > 1 ? parts[1][0] : '')).toUpperCase();
}

export function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] ?? '';
}
