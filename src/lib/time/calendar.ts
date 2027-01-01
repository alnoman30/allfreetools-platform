/** Dates without a time of day, so no time zone can move them. Pure functions, without the page. */

export interface Day {
  year: number;
  /** 1 to 12. */
  month: number;
  day: number;
}

const MS = 86_400_000;

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"] as const;
export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;

/** Days since January 1, 1970. */
export function toSerial({ year, month, day }: Day) {
  const date = new Date(0);
  date.setUTCFullYear(year, month - 1, day);
  return Math.round(date.getTime() / MS);
}

export function fromSerial(serial: number): Day {
  const date = new Date(serial * MS);
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1, day: date.getUTCDate() };
}

export const isLeap = (year: number) => (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
export const daysInMonth = (year: number, month: number) => [31, isLeap(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
export const isDay = ({ year, month, day }: Day) => [year, month, day].every(Number.isInteger) && year >= 1 && year <= 9999 && month >= 1 && month <= 12 && day >= 1 && day <= daysInMonth(year, month);

/** The date on the device's own calendar. */
export const dayOf = (date: Date): Day => ({ year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() });

export const weekday = (day: Day) => WEEKDAYS[(((toSerial(day) + 4) % 7) + 7) % 7];
/** "March 5, 2026" */
export const writeDay = ({ year, month, day }: Day) => `${MONTHS[month - 1]} ${day}, ${year}`;
/** "Mar 5, 2026" */
export const writeShortDay = ({ year, month, day }: Day) => `${MONTHS[month - 1].slice(0, 3)} ${day}, ${year}`;
/** "2026-03-05", as date fields and links want it. */
export const toIso = ({ year, month, day }: Day) => `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
export function fromIso(text: string): Day | undefined {
  const [, year, month, day] = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text) ?? [];
  const read = { year: Number(year), month: Number(month), day: Number(day) };
  return day && isDay(read) ? read : undefined;
}

export interface Span {
  years: number;
  months: number;
  days: number;
}

/**
 * Whole years, months and days from one date to a later one, counted like a calendar:
 * first full months, then the days that are left.
 */
export function between(from: Day, to: Day): Span {
  let months = (to.year - from.year) * 12 + to.month - from.month;
  let days = to.day - from.day;
  if (days < 0) {
    months--;
    // From the same day in the month before. In a shorter month that is its last day.
    const year = from.year + Math.floor((from.month - 1 + months) / 12);
    const month = ((from.month - 1 + months) % 12) + 1;
    days = toSerial(to) - toSerial({ year, month, day: Math.min(from.day, daysInMonth(year, month)) });
  }
  return { years: Math.floor(months / 12), months: months % 12, days };
}

/** "34 years, 5 months and 12 days", without the parts that are zero. */
export function writeSpan({ years, months, days }: Span) {
  const parts = ([[years, "year"], [months, "month"], [days, "day"]] as const).filter(([amount]) => amount).map(([amount, unit]) => `${amount.toLocaleString("en-US")} ${unit}${amount === 1 ? "" : "s"}`);
  if (!parts.length) return "0 days";
  return parts.length === 1 ? parts[0] : `${parts.slice(0, -1).join(", ")} and ${parts.at(-1)}`;
}

/** The birthday in a year. Without a February 29 it is on March 1. */
export const birthdayIn = (birth: Day, year: number): Day => (birth.month === 2 && birth.day === 29 && !isLeap(year) ? { year, month: 3, day: 1 } : { year, month: birth.month, day: birth.day });

/** The next birthday, which is today on the day itself, and the one before it. */
export function birthdays(birth: Day, on: Day) {
  const today = toSerial(on);
  const thisYear = birthdayIn(birth, on.year);
  const next = toSerial(thisYear) >= today ? thisYear : birthdayIn(birth, on.year + 1);
  const last = birthdayIn(birth, next.year - 1);
  return { next, last, turning: next.year - birth.year, left: toSerial(next) - today, length: toSerial(next) - toSerial(last) };
}

/** Days from Monday to Friday, from the first date up to the day before the second. */
export function countWeekdays(from: Day, to: Day) {
  const start = toSerial(from);
  const end = toSerial(to);
  let count = Math.floor((end - start) / 7) * 5;
  for (let at = end - ((end - start) % 7); at < end; at++) {
    const day = (((at + 4) % 7) + 7) % 7;
    if (day !== 0 && day !== 6) count++;
  }
  return count;
}

/** The dates that lead up to December 25 of a year. */
export function beforeChristmas(year: number) {
  const christmas = toSerial({ year, month: 12, day: 25 });
  const november = toSerial({ year, month: 11, day: 1 });
  // Thanksgiving is the fourth Thursday in November.
  const thanksgiving = november + ((4 - ((november + 4) % 7) + 7) % 7) + 21;
  // The fourth Sunday before Christmas Day.
  const lastSunday = christmas - (((christmas + 4) % 7) || 7);
  return [
    { name: "100 days before", at: christmas - 100 },
    { name: "50 days before", at: christmas - 50 },
    { name: "Thanksgiving", at: thanksgiving },
    { name: "Black Friday", at: thanksgiving + 1 },
    { name: "First Sunday of Advent", at: lastSunday - 21 },
    { name: "First door of the Advent calendar", at: toSerial({ year, month: 12, day: 1 }) },
    { name: "Christmas Eve", at: christmas - 1 },
  ].sort((a, b) => a.at - b.at);
}

/** Time left on the clock of the device. A day has 24 hours here, also when the clocks change. */
export function timeLeft(now: Date, target: Day) {
  const wall = now.getTime() - now.getTimezoneOffset() * 60_000;
  const seconds = Math.max(0, Math.ceil(toSerial(target) * 86_400 - wall / 1000));
  return { days: Math.floor(seconds / 86_400), hours: Math.floor(seconds / 3600) % 24, minutes: Math.floor(seconds / 60) % 60, seconds: seconds % 60 };
}

/** "January 20 to 26", or "January 28 to February 3". One day stays one day. */
export function writeRange(first: number, last: number) {
  const from = fromSerial(first);
  const to = fromSerial(last);
  const start = `${MONTHS[from.month - 1]} ${from.day}`;
  if (first === last) return start;
  return from.month === to.month && from.year === to.year ? `${start} to ${to.day}` : `${start} to ${MONTHS[to.month - 1]} ${to.day}`;
}

/** "Jan 20 to 26", for small places. */
export const writeShortRange = (first: number, last: number) => writeRange(first, last).replace(/[A-Z][a-z]+/g, (month) => month.slice(0, 3));

/** "today", "in 12 days", "3 days ago" */
export const fromToday = (days: number) => (days === 0 ? "today" : days === 1 ? "tomorrow" : days === -1 ? "yesterday" : days > 0 ? `in ${days} days` : `${-days} days ago`);
