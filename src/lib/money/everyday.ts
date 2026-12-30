import { cents } from "./loan";

/** Percentages come off one after the other, then the coupon, and the tax is on what is left. */
export function salePrice({ price, percents, coupon = 0, tax = 0, count = 1 }: { price: number; percents: readonly number[]; coupon?: number; tax?: number; count?: number }) {
  const full = cents(price * count);
  const reduced = cents(percents.reduce((left, percent) => left * (1 - percent / 100), full));
  const sale = cents(Math.max(0, reduced - coupon));
  const taxes = cents((sale * tax) / 100);
  return { full, sale, saved: cents(full - sale), taxes, total: cents(sale + taxes), percent: full ? ((full - sale) / full) * 100 : 0 };
}

export const percentOff = (full: number, sale: number) => ((full - sale) / full) * 100;
export const fullPrice = (sale: number, percent: number) => cents(sale / (1 - percent / 100));

export type RoundUp = "none" | "total" | "each";

export interface Split {
  tip: number;
  total: number;
  /** The tip as it turned out, after rounding. */
  percent: number;
  /** What each person pays. Cents that cannot be split go to the first ones. */
  shares: readonly { people: number; amount: number }[];
}

/** `tax` is the part of the bill that gets no tip. */
export function splitBill({ bill, percent, people, tax = 0, round = "none" }: { bill: number; percent: number; people: number; tax?: number; round?: RoundUp }): Split {
  const base = Math.max(0, bill - tax);
  let total = cents(bill + (base * percent) / 100);
  if (round === "total") total = Math.ceil(total - 1e-9);
  if (round === "each") total = Math.ceil(total / people - 1e-9) * people;
  const tip = cents(total - bill);
  const all = Math.round(total * 100);
  const low = Math.floor(all / people);
  const more = all - low * people;
  const shares = [
    { people: more, amount: (low + 1) / 100 },
    { people: people - more, amount: low / 100 },
  ].filter((share) => share.people > 0);
  return { tip, total, percent: base ? (tip / base) * 100 : 0, shares };
}

export type Pace = "week" | "twoWeeks" | "month" | "year";
/** How often something happens in an average month. */
const TIMES: Record<Pace, number> = { week: 52 / 12, twoWeeks: 26 / 12, month: 1, year: 1 / 12 };
export const aMonth = (amount: number, pace: Pace) => amount * TIMES[pace];
