import { DAY } from "@/lib/time/clock";

/** When to go to bed, counted in sleep cycles. */

/** Hours of sleep in 24 hours, as the CDC advises them. */
export const ages = [
  { id: "child", name: "6 to 12", hours: [9, 12] },
  { id: "teen", name: "13 to 17", hours: [8, 10] },
  { id: "adult", name: "18 to 64", hours: [7, 9] },
  { id: "senior", name: "65 and over", hours: [7, 8] },
] as const;

export type Age = (typeof ages)[number]["id"];

export interface Night {
  cycles: number;
  /** Minutes asleep. */
  asleep: number;
  bed: number;
  wake: number;
  /** As long as the CDC advises. */
  enough: boolean;
}

/** Nights that end with a full cycle, the longest first. */
export function nights({ from, time, cycle, falling, hours: [least, most] }: { from: "wake" | "bed"; time: number; cycle: number; falling: number; hours: readonly [number, number] }): Night[] {
  const longest = Math.floor((most * 60 + 1) / cycle);
  const list: Night[] = [];
  for (let cycles = longest; cycles >= Math.max(3, longest - 3); cycles--) {
    const asleep = cycles * cycle;
    const all = asleep + falling;
    const [bed, wake] = from === "wake" ? [time - all, time] : [time, time + all];
    list.push({ cycles, asleep, bed: ((bed % DAY) + DAY) % DAY, wake: wake % DAY, enough: asleep >= least * 60 });
  }
  return list;
}

export function writeHours(minutes: number) {
  const hours = Math.floor(minutes / 60);
  return `${hours} h${minutes % 60 ? ` ${minutes % 60} min` : ""}`;
}
