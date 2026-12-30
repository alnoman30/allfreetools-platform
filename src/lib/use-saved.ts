import { useCallback, useSyncExternalStore } from "react";

/** What is on this page only, for browsers that block their storage. */
const memory = new Map<string, string | null>();
const listeners = new Map<string, Set<() => void>>();

function get(key: string) {
  if (memory.has(key)) return memory.get(key)!;
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function set(key: string, text: string | null) {
  try {
    if (text === null) localStorage.removeItem(key);
    else localStorage.setItem(key, text);
    memory.delete(key);
  } catch {
    memory.set(key, text);
  }
  listeners.get(key)?.forEach((call) => call());
}

/** A text that stays in this browser until it is cleared. Null when there is none, and on the server. */
export function useSaved(key: string): [text: string | null, save: (text: string | null) => void] {
  const subscribe = useCallback(
    (listener: () => void) => {
      const own = listeners.get(key) ?? new Set();
      listeners.set(key, own.add(listener));
      const elsewhere = (event: StorageEvent) => (event.key === key || event.key === null) && listener();
      window.addEventListener("storage", elsewhere);
      return () => {
        own.delete(listener);
        window.removeEventListener("storage", elsewhere);
      };
    },
    [key],
  );
  const text = useSyncExternalStore(
    subscribe,
    () => get(key),
    () => null,
  );
  return [text, useCallback((next: string | null) => set(key, next), [key])];
}
