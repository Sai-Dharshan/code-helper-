import { useSyncExternalStore } from 'react';
import { z } from 'zod';
import { STORAGE_KEY } from '../config';
import { CODE_LANGS, type CodeLang } from './schema';

/**
 * All learner state lives in localStorage under one key:
 *   { v: 1, solved: { slug: epochMs }, bookmarks: { slug: epochMs },
 *     hints: { slug: { approachId: revealedCount } }, lang, lastVisited }
 */

const ProgressSchema = z.object({
  v: z.literal(1),
  solved: z.record(z.string(), z.number()),
  bookmarks: z.record(z.string(), z.number()),
  hints: z.record(z.string(), z.record(z.string(), z.number().int().min(0))),
  lang: z.enum(CODE_LANGS as [CodeLang, ...CodeLang[]]),
  lastVisited: z.object({ slug: z.string(), at: z.number() }).optional(),
});
export type ProgressState = z.infer<typeof ProgressSchema>;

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
    const parsed = ProgressSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : EMPTY;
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

function toggleIn(key: 'solved' | 'bookmarks', slug: string, value?: boolean) {
  const map = { ...state[key] };
  const on = value ?? !map[slug];
  if (on) map[slug] = Date.now();
  else delete map[slug];
  commit({ ...state, [key]: map });
}

export const toggleSolved = (slug: string, value?: boolean) => toggleIn('solved', slug, value);
export const toggleBookmark = (slug: string, value?: boolean) => toggleIn('bookmarks', slug, value);

/** Raise the revealed count (never lowers it). */
export function revealHints(slug: string, approachId: string, count: number) {
  const current = state.hints[slug]?.[approachId] ?? 0;
  if (count <= current) return;
  commit({
    ...state,
    hints: { ...state.hints, [slug]: { ...state.hints[slug], [approachId]: count } },
  });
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
    const parsed = ProgressSchema.safeParse(JSON.parse(json));
    if (!parsed.success) return { ok: false, error: 'That file is not a valid progress export.' };
    commit(parsed.data);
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
