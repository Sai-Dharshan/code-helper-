import { useCallback, useEffect, useRef, useState } from 'react';
import { STORAGE_KEY } from '../../config';
import { createStore } from '../store';
import { PLATFORM_ORDER, PLATFORMS, type PlatformId } from './meta';
import { API_ERROR_CODES, type ApiErrorCode, type ProfileFor, type PlatformProfile } from './types';

/**
 * Browser side of the stats endpoints. Only our own `/api/...` is ever called,
 * never the platforms. Answers are cached in localStorage: the cached copy
 * shows instantly and is refreshed in the background once it is 6 h old.
 */
export const STALE_AFTER_MS = 6 * 60 * 60 * 1000;

export class ApiError extends Error {
  constructor(
    readonly code: ApiErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

interface CacheEntry {
  username: string;
  savedAt: number;
  profile: PlatformProfile;
}

interface ProfileCache {
  v: 1;
  entries: Partial<Record<PlatformId, CacheEntry>>;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Just enough checking that a cached or fetched profile can be rendered safely. */
export function isProfile(v: unknown, id: PlatformId): v is PlatformProfile {
  return (
    isObject(v) &&
    v.platform === id &&
    typeof v.username === 'string' &&
    typeof v.profileUrl === 'string' &&
    isObject(v.stats) &&
    typeof v.fetchedAt === 'string' &&
    Array.isArray(v.warnings)
  );
}

export function parseCache(raw: unknown): ProfileCache | null {
  if (!isObject(raw) || raw.v !== 1 || !isObject(raw.entries)) return null;
  const entries: ProfileCache['entries'] = {};
  for (const id of PLATFORM_ORDER) {
    const e = raw.entries[id];
    if (isObject(e) && typeof e.username === 'string' && typeof e.savedAt === 'number' && isProfile(e.profile, id)) {
      entries[id] = { username: e.username, savedAt: e.savedAt, profile: e.profile };
    }
  }
  return { v: 1, entries };
}

export const profileCache = createStore<ProfileCache>(`${STORAGE_KEY}:platform-cache`, { v: 1, entries: {} }, parseCache);

/** Store a profile just fetched elsewhere (the connect dialog's preview). */
export function saveCachedProfile(id: PlatformId, username: string, profile: PlatformProfile) {
  profileCache.update((c) => ({ ...c, entries: { ...c.entries, [id]: { username, savedAt: Date.now(), profile } } }));
}

export function clearCachedProfile(id: PlatformId) {
  profileCache.update((c) => {
    if (!c.entries[id]) return c;
    const entries = { ...c.entries };
    delete entries[id];
    return { ...c, entries };
  });
}

const sameUser = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export async function fetchProfile<P extends PlatformId>(id: P, username: string, signal?: AbortSignal): Promise<ProfileFor<P>> {
  let res: Response;
  try {
    res = await fetch(`/api/${id}/${encodeURIComponent(username)}`, { signal, headers: { Accept: 'application/json' } });
  } catch (e) {
    if ((e as Error).name === 'AbortError') throw e;
    const offline = typeof navigator !== 'undefined' && navigator.onLine === false;
    throw new ApiError('UPSTREAM_DOWN', offline ? "You're offline." : 'Could not reach the stats service. Check your connection.');
  }
  // a static-only host (e.g. Netlify) answers /api with the site's index.html
  if (!(res.headers.get('content-type') ?? '').includes('json')) {
    throw new ApiError(
      'UPSTREAM_DOWN',
      res.ok ? "Live stats aren't available on this deployment (the /api functions run on Vercel)." : `The stats service answered ${res.status} without data.`,
    );
  }
  let body: unknown;
  try {
    body = await res.json();
  } catch {
    throw new ApiError('UPSTREAM_DOWN', `The stats service answered ${res.status} without data.`);
  }
  if (!res.ok) {
    const err = isObject(body) && isObject(body.error) ? body.error : {};
    const code = API_ERROR_CODES.includes(err.code as ApiErrorCode) ? (err.code as ApiErrorCode) : 'UPSTREAM_DOWN';
    throw new ApiError(code, typeof err.message === 'string' ? err.message : `${PLATFORMS[id].name} stats are unavailable.`);
  }
  if (!isProfile(body, id)) throw new ApiError('PARSE_CHANGED', `${PLATFORMS[id].name} stats came back in an unexpected format.`);
  return body as ProfileFor<P>;
}

export interface PlatformProfileState<P extends PlatformId> {
  /** Cached or fresh profile for the connected username. */
  profile?: ProfileFor<P>;
  loading: boolean;
  error?: ApiError;
  /** Fetch again now, ignoring the browser cache (the CDN may still answer). */
  refresh: () => void;
}

export function usePlatformProfile<P extends PlatformId>(id: P, username: string | undefined): PlatformProfileState<P> {
  const cache = profileCache.use();
  const cached = cache.entries[id];
  const entry = username && cached && sameUser(cached.username, username) ? cached : undefined;
  const [state, setState] = useState<{ loading: boolean; error?: ApiError }>({ loading: false });
  const controller = useRef<AbortController | null>(null);

  const run = useCallback(() => {
    if (!username) return;
    controller.current?.abort();
    const ctrl = new AbortController();
    controller.current = ctrl;
    setState({ loading: true });
    fetchProfile(id, username, ctrl.signal).then(
      (profile) => {
        if (ctrl.signal.aborted) return;
        saveCachedProfile(id, username, profile);
        setState({ loading: false });
      },
      (e: unknown) => {
        if (ctrl.signal.aborted) return;
        setState({ loading: false, error: e instanceof ApiError ? e : new ApiError('UPSTREAM_DOWN', String(e)) });
      },
    );
  }, [id, username]);

  // background refresh: nothing cached for this username, or the copy is old
  useEffect(() => {
    setState({ loading: false });
    if (!username) return;
    const current = profileCache.get().entries[id];
    const fresh = current && sameUser(current.username, username) && Date.now() - current.savedAt < STALE_AFTER_MS;
    if (!fresh) run();
    return () => controller.current?.abort();
  }, [id, username, run]);

  return { profile: entry?.profile as ProfileFor<P> | undefined, loading: state.loading, error: state.error, refresh: run };
}

/** "just now", "5 min ago", "3h ago", "2d ago". */
export function timeAgo(iso: string, now: number = Date.now()): string {
  const mins = Math.max(0, Math.round((now - Date.parse(iso)) / 60_000));
  if (!Number.isFinite(mins)) return 'at an unknown time';
  if (mins < 1) return 'just now';
  if (mins < 60) return `${mins} min ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  return `${Math.round(hours / 24)}d ago`;
}
