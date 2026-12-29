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
  [/(?:grams?|g)\.?$/i, 0.001],
];
const POUNDS_AND_OUNCES = /^(.*?)(?:pounds?|lbs?|#)\.?\s*(?:and\s+|,\s*)?([\d.,]+)\s*(?:ounces?|oz)\.?$/i;

export type Reading =
  | { kg: number; problem?: undefined }
  /** Nothing typed yet, so nothing to complain about either. */
  | { kg?: undefined; problem?: string };

/** Reads one of the two boxes. A unit that was typed along wins over the unit of the box. */
export function readWeight(text: string, box: WeightUnit): Reading {
  const typed = text.trim();
  if (!typed) return {};
  let kg: number | undefined;
  const mixed = POUNDS_AND_OUNCES.exec(typed);
  if (mixed) {
    const pounds = readNumber(mixed[1]);
    const ounces = readNumber(mixed[2]);
    if (pounds !== undefined && ounces !== undefined) kg = (pounds + ounces / 16) * KG_PER_LB;
  } else {
    const unit = UNITS.find(([name]) => name.test(typed));
    const amount = readNumber(unit ? typed.replace(unit[0], "") : typed);
    if (amount !== undefined) kg = amount * (unit ? unit[1] : box === "kg" ? 1 : KG_PER_LB);
  }
  if (kg === undefined) return { problem: "Type a number, such as 70 or 2.5." };
  if (kg < 0) return { problem: "A weight cannot be below zero." };
  if (kg > MAX_KG) return { problem: "That number is too large for this page." };
  return { kg };
}

export function toUnit(kg: number, unit: WeightUnit) {
  return unit === "kg" ? kg : kg / KG_PER_LB;
}

/** 23 kg is "50 lb 11.3 oz". Rounds once, so that 16 ounces always become a pound. */
export function poundsAndOunces(kg: number) {
  const tenths = Math.round((kg / KG_PER_LB) * 160);
  return `${Math.floor(tenths / 160).toLocaleString("en-US")} lb ${(tenths % 160) / 10} oz`;
}

/** 70 kg is "11 st 0.3 lb". */
export function stoneAndPounds(kg: number) {
  const tenths = Math.round((kg / KG_PER_LB) * 10);
  return `${Math.floor(tenths / 140).toLocaleString("en-US")} st ${(tenths % 140) / 10} lb`;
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
