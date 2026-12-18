import { useSyncExternalStore } from 'react';

/**
 * A tiny localStorage-backed store: one JSON value under one key, validated on
 * read, shared across components with useSyncExternalStore and synced across tabs.
 */
export interface Store<T> {
  get(): T;
  set(next: T): void;
  update(fn: (current: T) => T): void;
  subscribe(listener: () => void): () => void;
  use(): T;
}

export function createStore<T>(key: string, empty: T, parse: (raw: unknown) => T | null): Store<T> {
  const read = (): T => {
    try {
      const raw = typeof localStorage === 'undefined' ? null : localStorage.getItem(key);
      return raw ? (parse(JSON.parse(raw)) ?? empty) : empty;
    } catch {
      return empty;
    }
  };
  let value = read();
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (e) => {
      if (e.key === key) {
        value = read();
        emit();
      }
    });
  }

  const store: Store<T> = {
    get: () => value,
    set(next) {
      value = next;
      try {
        localStorage.setItem(key, JSON.stringify(next));
      } catch {
        /* storage full or unavailable: keep the in-memory value */
      }
      emit();
    },
    update: (fn) => store.set(fn(value)),
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    use: () => useSyncExternalStore(store.subscribe, store.get, store.get),
  };
  return store;
}
