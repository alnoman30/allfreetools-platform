import { readNumber, writeEntry } from "./number";

/** The pound is exactly this many kilograms, by the agreement of July 1, 1959. */
export const KG_PER_LB = 0.45359237;

export type WeightUnit = "kg" | "lb";

/** Beyond this the digits on the screen would no longer be true. */
const MAX_KG = 1e12;

const UNITS: readonly [name: RegExp, kilograms: number][] = [
  [/(?:kilograms?|kilos?|kgs?)\.?$/i, 1],
  [/(?:pounds?|lbs?|#)\.?$/i, KG_PER_LB],
  [/(?:ounces?|oz)\.?$/i, KG_PER_LB / 16],
  [/(?:stones?|st)\.?$/i, KG_PER_LB * 14],
  [/(?:grams?|g)\.?$/i, 0.001],
];
/** Two units in one line, such as 7 lb 8 oz, or 11 st 4 with or without "lb". */
const MIXED: readonly [pattern: RegExp, first: number, second: number][] = [
  [/^(.*?)(?:pounds?|lbs?|#)\.?\s*(?:and\s+|,\s*)?([\d.,]+)\s*(?:ounces?|oz)\.?$/i, KG_PER_LB, KG_PER_LB / 16],
  [/^(.*?)(?:stones?|st)\.?\s*(?:and\s+|,\s*)?([\d.,]+)\s*(?:pounds?|lbs?|#)?\.?$/i, KG_PER_LB * 14, KG_PER_LB],
];

export type Reading =
  | { kg: number; problem?: undefined }
  /** Nothing typed yet, so nothing to complain about either. */
  | { kg?: undefined; problem?: string };

/** Reads one of the two boxes. A unit that was typed along wins over the unit of the box. */
export function readWeight(text: string, box: WeightUnit): Reading {
  const typed = text.trim();
  if (!typed) return {};
  let kg: number | undefined;
  const mixed = MIXED.find(([pattern]) => pattern.test(typed));
  if (mixed) {
    const [pattern, first, second] = mixed;
    const [, a, b] = (pattern.exec(typed) ?? []).map(readNumber);
    if (a !== undefined && b !== undefined) kg = a * first + b * second;
  } else {
    const unit = UNITS.find(([name]) => name.test(typed));
    const amount = readNumber(unit ? typed.replace(unit[0], "") : typed);
    if (amount !== undefined) kg = amount * (unit ? unit[1] : box === "kg" ? 1 : KG_PER_LB);
  }
  return check(kg);
}

function check(kg?: number): Reading {
  if (kg === undefined) return { problem: "Type a number, such as 70 or 2.5." };
  if (kg < 0) return { problem: "A weight cannot be below zero." };
  if (kg > MAX_KG) return { problem: "That number is too large for this page." };
  return { kg };
}

/** Weights that are said in two parts. */
export type Pair = "lb-oz" | "st-lb";

const PAIRS: Record<Pair, { first: number; second: number; per: number }> = {
  "lb-oz": { first: KG_PER_LB, second: KG_PER_LB / 16, per: 16 },
  "st-lb": { first: KG_PER_LB * 14, second: KG_PER_LB, per: 14 },
};

/** Reads two boxes that belong together. An empty one counts as nothing. */
export function readPair([first, second]: readonly [string, string], pair: Pair): Reading {
  if (!first.trim() && !second.trim()) return {};
  const part = (text: string, size: number) => {
    if (!text.trim()) return 0;
    const amount = readNumber(text);
    // "7 lb 8 oz" pasted into one of the boxes is fine too.
    return amount === undefined ? readWeight(text, "lb").kg : amount * size;
  };
  const a = part(first, PAIRS[pair].first);
  const b = part(second, PAIRS[pair].second);
  if (a !== undefined && b !== undefined && (a < 0 || b < 0)) return check(-1);
  return check(a === undefined || b === undefined ? undefined : a + b);
}

/** The two parts of a weight. Rounds once, so that 16 ounces always become a pound. */
export function splitWeight(kg: number, pair: Pair, decimals = 1): [number, number] {
  const { second, per } = PAIRS[pair];
  const round = (value: number) => Number(value.toFixed(decimals));
  const total = round(kg / second);
  const first = Math.floor(total / per);
  return [first, round(total - first * per)];
}

export function toUnit(kg: number, unit: WeightUnit) {
  return unit === "kg" ? kg : kg / KG_PER_LB;
}

/** 23 kg is "50 lb 11.3 oz". */
export function poundsAndOunces(kg: number) {
  const [pounds, ounces] = splitWeight(kg, "lb-oz");
  return `${pounds.toLocaleString("en-US")} lb ${ounces} oz`;
}

/** 70 kg is "11 st 0.3 lb". */
export function stoneAndPounds(kg: number) {
  const [stone, pounds] = splitWeight(kg, "st-lb");
  return `${stone.toLocaleString("en-US")} st ${pounds} lb`;
}

export interface Entry {
  box: WeightUnit;
  text: string;
}

/** The weight as the end of a link, such as #70kg. */
export function weightToHash(kg: number, unit: WeightUnit) {
  return `#${writeEntry(toUnit(kg, unit)).replaceAll(",", "")}${unit}`;
}

/** Links can hold anything, so only a weight gets through. */
export function weightFromHash(hash: string): Entry | undefined {
  const [, amount, unit] = /^#(\d+(?:\.\d+)?)(kg|lb)$/.exec(hash) ?? [];
  if (!amount) return undefined;
  const box = unit as WeightUnit;
  const { kg } = readWeight(amount, box);
  return kg === undefined ? undefined : { box, text: writeEntry(Number(amount)) };
}

/** The same for two parts: #7lb8oz or #11st4lb. */
export function pairToHash(kg: number, pair: Pair) {
  const [first, second] = splitWeight(kg, pair, 4);
  const [a, b] = pair.split("-");
  return `#${first}${a}${second}${b}`;
}

export function pairFromHash(hash: string): { pair: Pair; parts: [string, string] } | undefined {
  const [, first, a, second, b] = /^#(\d+)(lb|st)(\d+(?:\.\d+)?)(oz|lb)$/.exec(hash) ?? [];
  const pair = `${a}-${b}`;
  if (pair !== "lb-oz" && pair !== "st-lb") return undefined;
  const parts: [string, string] = [writeEntry(Number(first)), writeEntry(Number(second))];
  return readPair(parts, pair).kg === undefined ? undefined : { pair, parts };
}
