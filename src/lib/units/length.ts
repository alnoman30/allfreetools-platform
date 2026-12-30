import { readNumber, writeEntry, type Decimals, writeResult } from "./number";

/** An inch is exactly this many millimeters, by the agreement of July 1, 1959. */
export const MM_PER_INCH = 25.4;

export type Metric = "mm" | "cm";
export type LengthUnit = Metric | "in";

const MM: Record<LengthUnit, number> = { mm: 1, cm: 10, in: MM_PER_INCH };

/** Beyond this the digits on the screen would no longer be true. */
const MAX_MM = 1e12;

const FOOT = MM_PER_INCH * 12;
const UNITS: readonly [name: RegExp, millimeters: number][] = [
  [/(?:millimet(?:er|re)s?|mm)\.?$/i, 1],
  [/(?:centimet(?:er|re)s?|cm)\.?$/i, 10],
  [/(?:met(?:er|re)s?|m)\.?$/i, 1000],
  [/(?:inch(?:es)?|in|")\.?$/i, MM_PER_INCH],
  [/(?:feet|foot|ft|')\.?$/i, FOOT],
  [/(?:yards?|yds?)\.?$/i, FOOT * 3],
];
/** Two units in one line, such as 5 ft 10 in, 5'10" or 1 m 75. */
const MIXED: readonly [pattern: RegExp, first: number, second: number][] = [
  [/^(.*?)(?:feet|foot|ft|')\.?\s*(?:and\s+|,\s*)?(\d.*?)\s*(?:inch(?:es)?|in|")?\.?$/i, FOOT, MM_PER_INCH],
  [/^([\d.,\s]+)(?:met(?:er|re)s?|m)\s*(?:and\s+|,\s*)?(\d+)\s*(?:centimet(?:er|re)s?|cm)?$/i, 1000, 10],
];

const SIGNS: Record<string, string> = { "½": "1/2", "¼": "1/4", "¾": "3/4", "⅛": "1/8", "⅜": "3/8", "⅝": "5/8", "⅞": "7/8" };

/** Marks for feet and inches, and ready fractions, come in many shapes. */
const tidy = (text: string) =>
  text
    .replace(/[½¼¾⅛⅜⅝⅞]/g, (sign) => ` ${SIGNS[sign]}`)
    .replace(/[⁄∕]/g, "/")
    .replace(/[’‘′`]/g, "'")
    .replace(/[”“″]|''/g, '"')
    .trim();

/** A number, or a fraction as on a tape measure: 3/8, 1 3/8 or 1-3/8. */
function readAmount(text: string) {
  const [, whole, top, bottom] = /^(?:(\d+)(?:\s+|\s*-\s*))?(\d+)\s*\/\s*(\d+)$/.exec(text.trim()) ?? [];
  if (!bottom) return readNumber(text);
  return Number(bottom) ? Number(whole ?? 0) + Number(top) / Number(bottom) : undefined;
}

export type LengthReading =
  | { mm: number; problem?: undefined }
  /** Nothing typed yet, so nothing to complain about either. */
  | { mm?: undefined; problem?: string };

/** Reads one of the two boxes. A unit that was typed along wins over the unit of the box. */
export function readLength(text: string, box: LengthUnit): LengthReading {
  const typed = tidy(text);
  if (!typed) return {};
  let mm: number | undefined;
  const mixed = MIXED.find(([pattern]) => pattern.test(typed));
  if (mixed) {
    const [pattern, first, second] = mixed;
    const [, a, b] = (pattern.exec(typed) ?? []).map(readAmount);
    if (a !== undefined && b !== undefined) mm = a * first + b * second;
  } else {
    const unit = UNITS.find(([name]) => name.test(typed));
    const amount = readAmount(unit ? typed.replace(unit[0], "") : typed);
    if (amount !== undefined) mm = amount * (unit ? unit[1] : MM[box]);
  }
  if (mm === undefined) return { problem: box === "in" ? "Type a number, such as 2.5 or 3/8." : "Type a number, such as 25 or 2.5." };
  if (mm < 0) return { problem: "A length cannot be below zero." };
  if (mm > MAX_MM) return { problem: "That number is too large for this page." };
  return { mm };
}

/** One length, or a size such as 30 x 20 x 10. A unit at the end counts for all parts. */
export function readSize(line: string, box: LengthUnit): { all: number[]; problem?: undefined } | { all?: undefined; problem?: string } {
  const parts = tidy(line).split(/\s*[x×*]\s*|\s+by\s+/i);
  if (parts.length === 1) {
    const { mm, problem } = readLength(line, box);
    return mm === undefined ? { problem } : { all: [mm] };
  }
  const unit = UNITS.find(([name]) => name.test(parts[parts.length - 1]));
  const all = parts.map((part) => {
    const { mm } = readLength(part, box);
    const own = UNITS.some(([name]) => name.test(part));
    return mm === undefined || own || !unit ? mm : (mm / MM[box]) * unit[1];
  });
  return all.some((mm) => mm === undefined) ? { problem: "Not a size" } : { all: all as number[] };
}

export function toLength(mm: number, unit: LengthUnit) {
  return mm / MM[unit];
}
export function fromLength(amount: number, unit: LengthUnit) {
  // 170.1 cm is 1701 mm, not 1700.9999999999998.
  return Number((amount * MM[unit]).toPrecision(15));
}

/** The parts of an inch that rulers and tape measures show. */
export type Parts = 8 | 16 | 32 | 64;

const divisor = (a: number, b: number): number => (b ? divisor(b, a % b) : a);

/** The closest mark on a tape measure, such as "2 3/8", and how far off it is in millimeters. */
export function toFraction(mm: number, parts: Parts) {
  const marks = Math.round((mm / MM_PER_INCH) * parts);
  const whole = Math.floor(marks / parts);
  const rest = marks % parts;
  const by = divisor(rest, parts);
  const fraction = rest ? `${rest / by}/${parts / by}` : "";
  return {
    text: [whole || !rest ? whole.toLocaleString("en-US") : "", fraction].filter(Boolean).join(" "),
    off: Number(((marks / parts) * MM_PER_INCH - mm).toFixed(6)),
  };
}

/** 170 cm is "5 ft 6.9 in", and 10 cm only "3.9 in". Rounds once, so that 12 inches always become a foot. */
export function feetAndInches(mm: number) {
  const tenths = Math.round((mm / MM_PER_INCH) * 10);
  const feet = Math.floor(tenths / 120);
  const inches = `${(tenths - feet * 120) / 10} in`;
  return feet ? `${feet.toLocaleString("en-US")} ft ${inches}` : inches;
}

/** The answer. Whole for large lengths on "auto", five digits for the rest. */
export const writeLength = (mm: number, unit: LengthUnit, decimals: Decimals = "auto") => writeResult(toLength(mm, unit), decimals);

/** The amount as it was typed, without the crumbs of the calculation. */
export const writeTyped = (mm: number, unit: LengthUnit) => writeEntry(Number(toLength(mm, unit).toPrecision(12)));

export interface LengthEntry {
  box: LengthUnit;
  text: string;
}

/** The length as the end of a link, such as #170cm. */
export function lengthToHash(mm: number, unit: LengthUnit) {
  return `#${writeTyped(mm, unit).replaceAll(",", "")}${unit}`;
}

/** Links can hold anything, so only a length in one of the two units gets through. */
export function lengthFromHash(hash: string, metric: Metric): LengthEntry | undefined {
  const [, amount, unit] = /^#(\d+(?:\.\d+)?)(mm|cm|in)$/.exec(hash) ?? [];
  if (!amount) return undefined;
  const { mm } = readLength(amount, unit as LengthUnit);
  if (mm === undefined) return undefined;
  const box = unit === "in" ? "in" : metric;
  return { box, text: writeTyped(mm, box) };
}
