import { toSerial, type Day } from "@/lib/time/calendar";

/** Days of a menstrual cycle, counted from the calendar. Days are numbers since 1970. */

export interface CycleInput {
  /** The first day of the last period. */
  last: Day;
  /** From one first day to the next. Two numbers when it changes. */
  shortest: number;
  longest: number;
  /** Days of bleeding. */
  period: number;
  today: Day;
}

export interface Window {
  first: number;
  last: number;
}

export interface Cycle {
  /** When this cycle began, or may begin: the earliest and the latest day. */
  start: Window;
  /** The days of bleeding, counted from the day in the middle. */
  period: Window;
  /** The day an egg may be released, about 14 days before the next period. */
  ovulation: Window;
  /** The five days before, and that day. */
  fertile: Window;
  /** The first day of the next period. */
  next: Window;
}

export const LUTEAL = 14;
export const SPERM = 5;

/** The cycles from the last period on. The further away, the wider the windows. */
export function cycles({ last, shortest, longest, period }: Omit<CycleInput, "today">, amount: number): Cycle[] {
  const from = toSerial(last);
  return Array.from({ length: amount }, (_, index) => {
    const start = { first: from + shortest * index, last: from + longest * index };
    const next = { first: from + shortest * (index + 1), last: from + longest * (index + 1) };
    const middle = Math.round((start.first + start.last) / 2);
    return {
      start,
      period: { first: middle, last: middle + period - 1 },
      ovulation: { first: next.first - LUTEAL, last: next.last - LUTEAL },
      fertile: { first: next.first - LUTEAL - SPERM, last: next.last - LUTEAL },
      next,
    };
  });
}

/** How many cycles lie between the last period and today, so the list can begin with the coming one. */
export function passed({ last, longest, today }: Pick<CycleInput, "last" | "longest" | "today">) {
  return Math.max(0, Math.ceil((toSerial(today) - toSerial(last)) / longest) - 1);
}

/** Usual for adults, by the Merck Manual. */
export const usual = { cycle: [24, 38], period: [4, 8] } as const;

/** From the day the egg is released to the due date. */
export const PREGNANCY = 266;
