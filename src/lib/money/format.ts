import { readNumber } from "@/lib/units/number";

const withCents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const whole = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat("en-US", { maximumFractionDigits: 1 });

/** $1,234.56 */
export const usd = (value: number) => withCents.format(value);
/** $1,235, for amounts far away in time, where cents would claim too much. */
export const usdWhole = (value: number) => whole.format(Math.round(value) || 0);
/** $1.2M, for the side of a chart. All numbers on one side are written alike, so it needs the highest. */
export function usdShort(value: number, highest = value) {
  if (highest < 10_000) return whole.format(value);
  // By hand, because the compact style of Intl is not the same in Node and in browsers.
  const [size, sign] = value >= 1e9 ? [1e9, "B"] : value >= 1e6 ? [1e6, "M"] : value >= 1e3 ? [1e3, "K"] : [1, ""];
  return `$${Math.round((value / size) * 10) / 10}${sign}`;
}
export const writePercent = (value: number) => `${percent.format(value)}%`;

/** An amount as people type it: 25000, 25,000, $25,000.50 or 25k. */
export function readAmount(text: string): number | undefined {
  const [, number, size] = /^\$?\s*(.*?)\s*([kKmM]?)$/.exec(text.trim()) ?? [];
  const value = number === undefined ? undefined : readNumber(number);
  if (value === undefined) return undefined;
  return value * (size ? (size.toLowerCase() === "k" ? 1_000 : 1_000_000) : 1);
}

/** The same amount with its commas, and with cents only when there are some. */
export const writeAmount = (value: number) => value.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(value) ? 0 : 2, maximumFractionDigits: 2 });

export interface Limit {
  min?: number;
  max: number;
  /** For example "Type a rate from 0 to 99". */
  hint: string;
  whole?: boolean;
}

export interface Read {
  /** Missing while the field is empty or wrong. */
  value?: number;
  problem?: string;
}

/** Reads a field and says what is wrong with it. An empty field is not wrong. */
export function check(text: string, { min = 0, max, hint, whole }: Limit): Read {
  if (!text.trim()) return {};
  const value = readAmount(text.replace(/%$/, ""));
  return value === undefined || value < min || value > max || (whole && !Number.isInteger(value)) ? { problem: hint } : { value };
}

/** Limits that several calculators share. */
export const MONEY: Limit = { min: 0.01, max: 999_999_999, hint: "Type an amount above 0, such as 25,000." };
export const MONEY_OR_ZERO: Limit = { max: 999_999_999, hint: "Type an amount, such as 200." };
export const RATE: Limit = { max: 99, hint: "Type a rate from 0 to 99, such as 6.5." };
export const PERCENT: Limit = { max: 100, hint: "Type a number from 0 to 100." };

/** "5 years", "4 years 2 months", "7 months" */
export function writeMonths(months: number) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  return [years && `${years} ${years === 1 ? "year" : "years"}`, (rest || !years) && `${rest} ${rest === 1 ? "month" : "months"}`].filter(Boolean).join(" ");
}
