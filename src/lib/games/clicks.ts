export const DURATIONS = [1, 5, 10, 30, 60] as const;
export type Duration = (typeof DURATIONS)[number];

export interface ClickResult {
  duration: Duration;
  clicks: number;
  /** Clicks per second over the whole time. */
  rate: number;
  /** Most clicks within any one second. */
  peak: number;
  /** Clicks in every full second. */
  seconds: readonly number[];
}

/** `times` are the clicks in milliseconds since the first one, which counts too. */
export function count(times: readonly number[], duration: Duration): ClickResult {
  const valid = times.filter((time) => time >= 0 && time < duration * 1000);
  const seconds = Array<number>(duration).fill(0);
  for (const time of valid) seconds[Math.floor(time / 1000)]++;
  let peak = 0;
  for (let first = 0, last = 0; last < valid.length; last++) {
    while (valid[last] - valid[first] >= 1000) first++;
    peak = Math.max(peak, last - first + 1);
  }
  return { duration, clicks: valid.length, rate: valid.length / duration, peak, seconds };
}

export const paces = [
  { name: "Snail", from: 0 },
  { name: "Turtle", from: 3 },
  { name: "Rabbit", from: 5 },
  { name: "Hummingbird", from: 8 },
  { name: "Rocket", from: 11 },
] as const;
export type Pace = (typeof paces)[number]["name"];

/** Only for fun, and our own scale. */
export const paceOf = (rate: number): Pace => paces.findLast(({ from }) => rate >= from)!.name;
