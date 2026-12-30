import { writeColons } from "./clock";

/** What a stopwatch has to remember. Everything else is worked out from it. */
export interface Watch {
  /** When it was last started, by the clock of the device. Left out while it stands still. */
  since?: number;
  /** Milliseconds from before the last start. */
  before: number;
  /** The total at the end of each lap, in milliseconds. */
  laps: readonly number[];
}

export const stopped: Watch = { before: 0, laps: [] };
export const MAX_LAPS = 999;

/** Never less than before, also when the device corrects its clock. */
export const elapsed = ({ since, before, laps }: Watch, now: number) => Math.max(before, laps.at(-1) ?? 0, since === undefined ? 0 : before + now - since);

export const start = (watch: Watch, now: number): Watch => (watch.since === undefined ? { ...watch, since: now } : watch);
export const stop = (watch: Watch, now: number): Watch => (watch.since === undefined ? watch : { before: elapsed(watch, now), laps: watch.laps });
export const lap = (watch: Watch, now: number): Watch => (watch.since === undefined || watch.laps.length >= MAX_LAPS ? watch : { ...watch, laps: [...watch.laps, elapsed(watch, now)] });

/** Reads what the browser kept. Anything odd counts as a stopwatch at zero. */
export function readWatch(text: string | null): Watch {
  try {
    const { since, before, laps } = JSON.parse(text ?? "") as Watch;
    const fine = (value: unknown) => typeof value === "number" && Number.isFinite(value) && value >= 0;
    if (!fine(before) || !Array.isArray(laps) || !laps.every(fine) || (since !== undefined && !fine(since))) return stopped;
    return { ...(since !== undefined && { since }), before, laps };
  } catch {
    return stopped;
  }
}

/** "01:05.32", and "1:01:05.32" from an hour on. Cut off, not rounded: a stopwatch never runs ahead. */
export function writeWatch(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  const text = seconds < 3600 ? `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}` : writeColons(seconds, true);
  return `${text}.${String(Math.floor(milliseconds / 10) % 100).padStart(2, "0")}`;
}

export interface Lap {
  number: number;
  time: number;
  total: number;
  mark?: "fastest" | "slowest";
}

/** The laps with their own times. From two on, the fastest and the slowest are marked. */
export function listLaps(laps: readonly number[]): Lap[] {
  const times = laps.map((total, index) => total - (laps[index - 1] ?? 0));
  const least = Math.min(...times);
  const most = Math.max(...times);
  return times.map((time, index) => ({
    number: index + 1,
    time,
    total: laps[index],
    ...(times.length > 1 && least !== most && (time === least ? { mark: "fastest" as const } : time === most ? { mark: "slowest" as const } : {})),
  }));
}
