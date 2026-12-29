"use client";

import { useSyncExternalStore } from "react";

/**
 * Recently used tools. Kept in this browser's localStorage and never sent
 * anywhere. People can clear the list or switch it off.
 */

const LIST_KEY = "recent-tools";
const OFF_KEY = "recent-tools-off";
const MAX = 8;

export interface RecentTool {
  id: string;
  openedAt: number;
}

interface State {
  /** False on the server and during hydration, so the page can show a placeholder. */
  ready: boolean;
  remember: boolean;
  items: RecentTool[];
}

const serverState: State = { ready: false, remember: true, items: [] };
let state: State | null = null;
const listeners = new Set<() => void>();

function read(): State {
  try {
    const remember = localStorage.getItem(OFF_KEY) !== "1";
    const raw: unknown = JSON.parse(localStorage.getItem(LIST_KEY) ?? "[]");
    const items = Array.isArray(raw)
      ? raw.filter((item): item is RecentTool => typeof item?.id === "string" && typeof item?.openedAt === "number").slice(0, MAX)
      : [];
    return { ready: true, remember, items };
  } catch {
    // Storage can be blocked or hold something unexpected. Carry on without it.
    return { ready: true, remember: true, items: [] };
  }
}

function getState() {
  state ??= read();
  return state;
}

function commit(next: State) {
  state = next;
  try {
    localStorage.setItem(LIST_KEY, JSON.stringify(next.items));
    if (next.remember) localStorage.removeItem(OFF_KEY);
    else localStorage.setItem(OFF_KEY, "1");
  } catch {
    // Nothing to do: the list still works until the page is closed.
  }
  listeners.forEach((listener) => listener());
}

function onStorage(event: StorageEvent) {
  if (event.key !== null && event.key !== LIST_KEY && event.key !== OFF_KEY) return;
  state = read();
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener("storage", onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener("storage", onStorage);
  };
}

export function useRecentTools() {
  return useSyncExternalStore(subscribe, getState, () => serverState);
}

export function recordRecentTool(id: string) {
  const current = getState();
  if (!current.remember) return;
  commit({ ...current, items: [{ id, openedAt: Date.now() }, ...current.items.filter((item) => item.id !== id)].slice(0, MAX) });
}

export function clearRecentTools() {
  commit({ ...getState(), items: [] });
}

/** Switching off also clears the list, so nothing stays behind. */
export function setRememberTools(remember: boolean) {
  commit({ ready: true, remember, items: remember ? getState().items : [] });
}

export function openedLabel(openedAt: number, now = Date.now()) {
  const minutes = Math.floor((now - openedAt) / 60_000);
  if (minutes < 1) return "Opened just now";
  if (minutes < 60) return `Opened ${minutes} ${minutes === 1 ? "minute" : "minutes"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Opened ${hours} ${hours === 1 ? "hour" : "hours"} ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return "Opened yesterday";
  if (days < 30) return `Opened ${days} days ago`;
  return `Opened on ${new Date(openedAt).toLocaleDateString("en-US", { month: "long", day: "numeric" })}`;
}
