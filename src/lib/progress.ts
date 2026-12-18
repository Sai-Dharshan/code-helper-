import { useSyncExternalStore } from 'react';
import { STORAGE_KEY } from '../config';
import { CODE_LANGS, type CodeLang } from './constants';
import { dayKey } from './streaks';

/**
 * All learner state lives in localStorage under one key:
 *   { v: 1, solved: { slug: epochMs }, bookmarks: { slug: epochMs },
 *     hints: { slug: { approachId: revealedCount } }, lang, lastVisited }
 */
export interface ProgressState {
  v: 1;
  solved: Record<string, number>;
  bookmarks: Record<string, number>;
  hints: Record<string, Record<string, number>>;
  lang: CodeLang;
  lastVisited?: { slug: string; at: number };
  /** Activity per local day (YYYY-MM-DD → count): opening hints, marking solved. */
  activity?: Record<string, number>;
}

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const isNumberMap = (v: unknown): v is Record<string, number> =>
  isObject(v) && Object.values(v).every((x) => typeof x === 'number' && Number.isFinite(x));

/** Hand-rolled validation (no schema library in the main bundle). */
export function parseProgress(raw: unknown): ProgressState | null {
  if (!isObject(raw) || raw.v !== 1) return null;
  if (!isNumberMap(raw.solved) || !isNumberMap(raw.bookmarks)) return null;
  if (!isObject(raw.hints)) return null;
  for (const perApproach of Object.values(raw.hints)) {
    if (!isNumberMap(perApproach) || Object.values(perApproach).some((n) => !Number.isInteger(n) || n < 0)) return null;
  }
  if (!CODE_LANGS.includes(raw.lang as CodeLang)) return null;
  if (raw.activity !== undefined && !isNumberMap(raw.activity)) return null;
  if (raw.lastVisited !== undefined) {
    const lv = raw.lastVisited;
    if (!isObject(lv) || typeof lv.slug !== 'string' || typeof lv.at !== 'number') return null;
  }
  return raw as unknown as ProgressState;
}

const EMPTY: ProgressState = { v: 1, solved: {}, bookmarks: {}, hints: {}, lang: 'python' };

interface KV {
  getItem(k: string): string | null;
  setItem(k: string, v: string): void;
}
function memoryStorage(): KV {
  const m = new Map<string, string>();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v) };
}
function pickStorage(): KV {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(`${STORAGE_KEY}:probe`, '1');
      return localStorage;
    }
  } catch {
    /* private mode / disabled storage: fall through */
  }
  return memoryStorage();
}

let storage: KV = pickStorage();
let state: ProgressState = read();
const listeners = new Set<() => void>();

function read(): ProgressState {
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    return parseProgress(JSON.parse(raw)) ?? EMPTY;
  } catch {
    return EMPTY;
  }
}

function commit(next: ProgressState) {
  state = next;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* quota exceeded: keep in-memory state */
  }
  listeners.forEach((l) => l());
}

if (typeof window !== 'undefined') {
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) {
      state = read();
      listeners.forEach((l) => l());
    }
  });
}

/* ---------------- reads ---------------- */

export const getProgress = (): ProgressState => state;

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useProgress(): ProgressState {
  return useSyncExternalStore(subscribe, getProgress, getProgress);
}

/** Revealed hint count for an approach; opening an approach reveals hint 1. */
export function revealedCount(s: ProgressState, slug: string, approachId: string, total: number): number {
  const n = s.hints[slug]?.[approachId] ?? 1;
  return Math.max(1, Math.min(total, n));
}

/** Hints opened across all approaches (only counts explicitly stored progress). */
export function openedHints(s: ProgressState, slug: string): number {
  return Object.values(s.hints[slug] ?? {}).reduce((a, b) => a + b, 0);
}

/* ---------------- writes ---------------- */

function withActivity(s: ProgressState): ProgressState {
  const today = dayKey();
  return { ...s, activity: { ...s.activity, [today]: (s.activity?.[today] ?? 0) + 1 } };
}

function toggleIn(key: 'solved' | 'bookmarks', slug: string, value?: boolean) {
  const map = { ...state[key] };
  const on = value ?? !map[slug];
  if (on) map[slug] = Date.now();
  else delete map[slug];
  const next = { ...state, [key]: map };
  commit(key === 'solved' && on ? withActivity(next) : next); // marking solved counts as activity
}

export const toggleSolved = (slug: string, value?: boolean) => toggleIn('solved', slug, value);
export const toggleBookmark = (slug: string, value?: boolean) => toggleIn('bookmarks', slug, value);

/** Raise the revealed count (never lowers it). */
export function revealHints(slug: string, approachId: string, count: number) {
  const current = state.hints[slug]?.[approachId] ?? 0;
  if (count <= current) return;
  commit(
    withActivity({
      ...state,
      hints: { ...state.hints, [slug]: { ...state.hints[slug], [approachId]: count } },
    }),
  );
}

export function setLang(lang: CodeLang) {
  if (state.lang !== lang) commit({ ...state, lang });
}

export function setLastVisited(slug: string) {
  if (state.lastVisited?.slug === slug) return;
  commit({ ...state, lastVisited: { slug, at: Date.now() } });
}

/* ---------------- export / import ---------------- */

export function exportProgress(): string {
  return JSON.stringify(state, null, 2);
}

export function importProgress(json: string): { ok: true } | { ok: false; error: string } {
  try {
    const parsed = parseProgress(JSON.parse(json));
    if (!parsed) return { ok: false, error: 'That file is not a valid progress export.' };
    commit(parsed);
    return { ok: true };
  } catch {
    return { ok: false, error: 'That file is not valid JSON.' };
  }
}

export function resetProgress() {
  commit(EMPTY);
}

/** Test hook: swap the storage backend and reload. */
export function __setStorageForTests(kv: KV) {
  storage = kv;
  state = read();
}
