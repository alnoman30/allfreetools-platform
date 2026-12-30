import { useSyncExternalStore } from "react";

import { dayOf, type Day } from "@/lib/time/calendar";

interface Clock {
  value: number;
  listeners: Set<() => void>;
  timer?: ReturnType<typeof setTimeout>;
}

/** One clock for every pace, shared by everything on the page that ticks at it. */
const clocks = new Map<number, Clock>();

function clockFor(every: number) {
  let clock = clocks.get(every);
  if (!clock) clocks.set(every, (clock = { value: Date.now(), listeners: new Set() }));
  return clock;
}

function subscribeTo(every: number, listener: () => void) {
  const clock = clockFor(every);
  const tick = () => {
    clock.value = Date.now();
    clock.listeners.forEach((call) => call());
    // On the full second or minute, not some time after it.
    clock.timer = setTimeout(tick, every - (Date.now() % every) + 5);
  };
  // Timers sleep in a hidden tab, so look again when people come back.
  const wake = () => {
    if (document.hidden) return;
    clearTimeout(clock.timer);
    tick();
  };
  clock.listeners.add(listener);
  if (clock.listeners.size === 1) {
    clock.value = Date.now();
    clock.timer = setTimeout(tick, every - (Date.now() % every) + 5);
    listener();
  }
  document.addEventListener("visibilitychange", wake);
  return () => {
    clock.listeners.delete(listener);
    if (!clock.listeners.size) clearTimeout(clock.timer);
    document.removeEventListener("visibilitychange", wake);
  };
}

const paces = new Map<number, [subscribe: (listener: () => void) => () => void, get: () => number]>();

/** The time on the device, in milliseconds. Undefined on the server, which cannot know it. */
export function useNow(every = 1000): number | undefined {
  let pace = paces.get(every);
  if (!pace) paces.set(every, (pace = [(listener) => subscribeTo(every, listener), () => clockFor(every).value]));
  return useSyncExternalStore<number | undefined>(pace[0], pace[1], () => undefined);
}

/** The date on the device. It changes at midnight without a reload. */
export function useToday(): Day | undefined {
  const now = useNow(60_000);
  return now === undefined ? undefined : dayOf(new Date(now));
}
