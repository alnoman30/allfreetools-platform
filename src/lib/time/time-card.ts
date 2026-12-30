import { minutesBetween, readTime, type ClockStyle, type TypedTime } from "./clock";

/** One day on a time card, as it was typed. */
export interface CardDay {
  start: TypedTime;
  end: TypedTime;
  /** Unpaid minutes. */
  pause: string;
}

export type Overtime = "none" | "week" | "day";
export type Rounding = 0 | 5 | 6 | 15;

export interface DayResult {
  /** Paid minutes. Left out for a day that is empty or cannot be read. */
  minutes?: number;
  problem?: string;
  /** Only one of the two times is there, so it may still be on its way. */
  open?: true;
}

const roundTo = (minutes: number, step: Rounding) => (step ? Math.round(minutes / step) * step : minutes);

/** The paid time of one day. Start and end are rounded one by one, as a time clock does it. */
export function workDay({ start, end, pause }: CardDay, style: ClockStyle, rounding: Rounding = 0): DayResult {
  const typed = [start.text.trim(), end.text.trim()];
  if (!typed[0] && !typed[1]) return {};
  const from = readTime(start, style);
  const to = readTime(end, style);
  if (typed[0] && !from) return { problem: "Check the start time." };
  if (typed[1] && !to) return { problem: "Check the end time." };
  if (!from || !to) return { problem: from ? "The end is missing." : "The start is missing.", open: true };
  if (from.minutes === to.minutes) return { problem: "Start and end are the same." };
  const worked = minutesBetween(roundTo(from.minutes, rounding), roundTo(to.minutes, rounding));
  const paused = pause.trim() ? Number(pause) : 0;
  if (!Number.isFinite(paused) || paused < 0) return { problem: "Check the break." };
  if (paused > worked) return { problem: "The break is longer than the shift." };
  return { minutes: worked - paused };
}

const WEEK = 40 * 60;
const SHIFT = 8 * 60;

/** Splits a week into regular time and overtime. "day" counts what is over 8 hours a day, or over 40 in the week. */
export function splitWeek(days: readonly DayResult[], rule: Overtime) {
  const worked = days.map((day) => day.minutes ?? 0);
  const total = worked.reduce((sum, minutes) => sum + minutes, 0);
  let overtime = 0;
  if (rule === "week") overtime = Math.max(0, total - WEEK);
  if (rule === "day") {
    const daily = worked.reduce((sum, minutes) => sum + Math.max(0, minutes - SHIFT), 0);
    overtime = daily + Math.max(0, total - daily - WEEK);
  }
  return { total, regular: total - overtime, overtime };
}

/** Money for a week, in cents to the nearest one. */
export const pay = ({ regular, overtime }: { regular: number; overtime: number }, rate: number, factor: number) => Math.round((regular / 60) * rate * 100 + (overtime / 60) * rate * factor * 100) / 100;
