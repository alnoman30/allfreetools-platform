/** Times of day and lengths of time, as people type and read them. Pure functions, without the page. */

export const DAY = 24 * 60;

export type Half = "am" | "pm";
/** How a time of day is written: 5:30 PM or 17:30. */
export type ClockStyle = "12" | "24";

/** What is in a field, before anyone knows if it is a time. */
export interface TypedTime {
  text: string;
  half: Half;
}

/** Minutes after midnight. `half` is set when the text itself says AM or PM, or uses 24 hours. */
export interface ReadTime {
  minutes: number;
  half: Half;
}

const halfOf = (minutes: number): Half => (minutes % DAY < DAY / 2 ? "am" : "pm");

/**
 * Reads 9, 930, 9:30, 9.30, 9:30 pm, 9p, 17:30, 1730, 0930, noon and midnight. A time that
 * could be both takes the half that the switch next to the field shows.
 */
export function readTime({ text, half }: TypedTime, style: ClockStyle = "12"): ReadTime | undefined {
  const typed = text.trim().toLowerCase().replace(/\s*(?:hours?|hrs?|h|uhr|z)$/, "");
  if (typed === "noon") return { minutes: DAY / 2, half: "pm" };
  if (typed === "midnight") return { minutes: 0, half: "am" };
  const [, digits, letter] = /^([\d:.\sh]+?)\s*(?:([ap])\.?\s*(?:m\.?)?)?$/.exec(typed) ?? [];
  if (!digits) return undefined;
  const parts = digits.trim().split(/[:.\sh]+/);
  if (parts.length > 3 || parts.some((part) => !/^\d+$/.test(part))) return undefined;
  const solid = parts.length === 1 && parts[0].length > 2;
  if (solid && parts[0].length > 4) return undefined;
  const hour = Number(solid ? parts[0].slice(0, -2) : parts[0]);
  const minute = Number(solid ? parts[0].slice(-2) : (parts[1] ?? 0));
  if (minute > 59 || hour > 24 || (hour === 24 && minute > 0) || (parts[1]?.length ?? 2) > 2) return undefined;
  if (letter) {
    if (hour < 1 || hour > 12) return undefined;
    const minutes = (hour % 12) * 60 + minute + (letter === "p" ? DAY / 2 : 0);
    return { minutes, half: halfOf(minutes) };
  }
  // 13 and up, 0 and 0930 can only be a time on the 24-hour clock.
  const long = style === "24" || hour > 12 || hour === 0 || (solid && parts[0].length === 4 && parts[0][0] === "0");
  const minutes = long ? (hour * 60 + minute) % DAY : (hour % 12) * 60 + minute + (half === "pm" ? DAY / 2 : 0);
  return { minutes, half: halfOf(minutes) };
}

const two = (value: number) => String(value).padStart(2, "0");

/** The digits alone: "5:30" or "17:30". */
export function clockDigits(minutes: number, style: ClockStyle) {
  const at = ((Math.round(minutes) % DAY) + DAY) % DAY;
  const hour = Math.floor(at / 60);
  return `${style === "24" ? two(hour) : hour % 12 || 12}:${two(at % 60)}`;
}

/** "5:30 PM" or "17:30". */
export function writeTime(minutes: number, style: ClockStyle = "12") {
  const at = ((Math.round(minutes) % DAY) + DAY) % DAY;
  return style === "24" ? clockDigits(at, "24") : `${clockDigits(at, "12")} ${halfOf(at).toUpperCase()}`;
}

/** A time as the content of a field. */
export const typedTime = (minutes: number, style: ClockStyle): TypedTime => ({ text: clockDigits(minutes, style), half: halfOf(((minutes % DAY) + DAY) % DAY) });

/** "1730", as it is written in the military. */
export const writeMilitary = (minutes: number) => clockDigits(minutes, "24").replace(":", "");

const ONES = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"];
const TENS = ["", "", "twenty", "thirty", "forty", "fifty"];
const spell = (value: number) => (value < 20 ? ONES[value] : `${TENS[Math.floor(value / 10)]}${value % 10 ? `-${ONES[value % 10]}` : ""}`);

/** 0600 is "zero six hundred", 1745 is "seventeen forty-five". */
export function sayMilitary(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const first = hour === 0 && !minute ? "zero" : hour < 10 ? `zero ${ONES[hour]}` : spell(hour);
  if (!minute) return `${first} hundred`;
  return `${first} ${minute < 10 ? `zero ${ONES[minute]}` : spell(minute)}`;
}

/** Minutes from one time of day to the next. An end before the start is on the next day. */
export const minutesBetween = (start: number, end: number) => (end - start + DAY) % DAY;

/** "8 h 30 min", "45 min" or "2 h". Seconds only when there are some. */
export function writeDuration(seconds: number) {
  const total = Math.abs(Math.round(seconds));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const rest = total % 60;
  const parts = [hours && `${hours.toLocaleString("en-US")} h`, minutes && `${minutes} min`, rest && `${rest} s`].filter(Boolean);
  return `${seconds < 0 && total ? "-" : ""}${parts.join(" ") || "0 min"}`;
}

/** "8:30", or "8:30:15" when there are seconds. */
export function writeColons(seconds: number, withSeconds = seconds % 60 !== 0) {
  const total = Math.abs(Math.round(seconds));
  return `${seconds < 0 && total ? "-" : ""}${Math.floor(total / 3600)}:${two(Math.floor((total % 3600) / 60))}${withSeconds ? `:${two(total % 60)}` : ""}`;
}

/** 8 h 30 min is 8.5 hours. Two decimals are enough for a payslip. */
export const decimalHours = (minutes: number, digits = 2) => (Math.round((minutes / 60) * 10 ** digits + Number.EPSILON) / 10 ** digits).toLocaleString("en-US", { maximumFractionDigits: digits });

const LENGTHS: readonly [unit: RegExp, seconds: number][] = [
  [/^d(?:ays?)?$/, 86_400],
  [/^h(?:(?:ou)?rs?)?$/, 3600],
  [/^m(?:in(?:ute)?s?)?$/, 60],
  [/^s(?:ec(?:ond)?s?)?$/, 1],
];

/** Reads a length of time: 1:20 (hours and minutes), 1:20:30, 1h 20m, 90 min, 2.5 hours. In seconds. */
export function readDuration(text: string): number | undefined {
  const typed = text.trim().toLowerCase().replace(/[−–]/g, "-");
  const sign = typed.startsWith("-") ? -1 : 1;
  const rest = typed.replace(/^[-+]\s*/, "");
  const [, hours, minutes, seconds] = /^(\d+):(\d{1,2})(?::(\d{1,2}(?:\.\d+)?))?$/.exec(rest) ?? [];
  if (hours) return Number(minutes) > 59 || Number(seconds ?? 0) >= 60 ? undefined : sign * (Number(hours) * 3600 + Number(minutes) * 60 + Number(seconds ?? 0));
  const parts = [...rest.matchAll(/(\d+(?:[.,]\d+)?|[.,]\d+)\s*([a-z]+)\.?[\s,]*(?:and\s+)?/g)];
  if (!parts.length || parts.map(([all]) => all).join("") !== rest) return undefined;
  let total = 0;
  for (const [, amount, unit] of parts) {
    const size = LENGTHS.find(([name]) => name.test(unit))?.[1];
    if (!size) return undefined;
    total += Number(amount.replace(",", ".")) * size;
  }
  return sign * Math.round(total * 100) / 100;
}
