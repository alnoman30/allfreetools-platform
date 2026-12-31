import type { Read } from "@/lib/money/format";
import { feetAndInches, readLength } from "@/lib/units/length";

/** Lengths and areas for the house and the yard. Everything is worked out in feet. */

export type System = "us" | "metric";

export const MM_PER_FOOT = 304.8;
export const SQ_M = 0.3048 ** 2;
export const CU_M = 0.3048 ** 3;
/** Beyond this it is no longer a yard. It is close to 19 miles. */
const MOST = 100_000;

/**
 * A field for a length holds one text: "12'6" is 12 feet 6 inches, and in meters it is "3.81".
 * Both parts can be fractions, and a unit that is typed along counts.
 */
export const splitFeet = (text: string): [feet: string, inches: string] => {
  const [feet = "", inches = ""] = text.split("'");
  return [feet, inches];
};
export const joinFeet = (feet: string, inches: string) => (inches ? `${feet}'${inches}` : feet);

const hasUnit = (text: string) => /[a-z"”″]/i.test(text);

export function readFeet(text: string, system: System, { zero = false, max = MOST }: { zero?: boolean; max?: number } = {}): Read {
  if (!text.replaceAll("'", "").trim()) return {};
  const problem = system === "us" ? "Type a length, such as 12 or 12.5." : "Type a length, such as 3.5.";
  let mm = 0;
  const parts = system === "us" ? splitFeet(text) : [text];
  for (const [index, part] of parts.entries()) {
    if (!part.trim()) continue;
    const read = readLength(hasUnit(part) ? part : `${part} ${system === "metric" ? "m" : index ? "in" : "ft"}`, "in");
    if (read.mm === undefined) return { problem };
    mm += read.mm;
  }
  // 12 ft are 12, not 11.999999999999998.
  const feet = Number((mm / MM_PER_FOOT).toPrecision(12));
  if (feet > max) return { problem: "That is too long for this page." };
  if (!feet && !zero) return { problem: "Type a length above 0." };
  return { value: feet };
}

const tidy = (value: number, digits: number) => String(Number(value.toFixed(digits)));

/** Writes a length the way a field holds it. */
export function toField(feet: number, system: System): string {
  if (system === "metric") return tidy(feet * 0.3048, 3);
  const tenths = Math.round(feet * 120);
  const whole = Math.floor(tenths / 120);
  return joinFeet(String(whole), tenths % 120 ? tidy((tenths % 120) / 10, 1) : "");
}

/** The same length after someone changed from feet to meters or back. */
export function convertField(text: string, from: System, to: System) {
  const { value } = readFeet(text, from, { zero: true });
  return value === undefined ? text : toField(value, to);
}

/** "12 ft 6 in" or "3.81 m", for the drawings. */
export const writeFeet = (feet: number, system: System) => (system === "metric" ? `${number(feet * 0.3048)} m` : feetAndInches(feet * MM_PER_FOOT).replace(/ 0 in$/, ""));

/** Two digits behind the point, and fewer for large numbers. */
export function number(value: number) {
  return value.toLocaleString("en-US", { maximumFractionDigits: value >= 10_000 ? 0 : value >= 1_000 ? 1 : 2 });
}

/** "120 sq ft" or "11.15 m²" */
export const writeArea = (squareFeet: number, system: System) => (system === "metric" ? `${number(squareFeet * SQ_M)} m²` : `${number(squareFeet)} sq ft`);

/** Whole pieces that have to be bought. A crumb of the calculation does not count as one more. */
export const whole = (value: number) => Math.ceil(value - 1e-9);
export const plural = (count: number, one: string, many = `${one}s`) => `${count.toLocaleString("en-US")} ${count === 1 ? one : many}`;
