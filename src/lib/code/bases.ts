/**
 * Binary and decimal numbers of any length, exact to the last digit. Numbers in JavaScript
 * lose digits after 53 bits, so everything here is a BigInt: `whole` and `part / 2^places`.
 */

export type Side = "binary" | "decimal";

export interface Entry {
  side: Side;
  text: string;
}

export interface Value {
  negative: boolean;
  /** Before the point. */
  whole: bigint;
  /** The binary digits after the point. */
  fraction: string;
  /** Plain decimal digits, such as "-5.625". */
  decimal: string;
  /** The binary digits before the point as they were typed, with zeros in front, or the shortest way. */
  digits: string;
  /** The decimal number has no end in binary, as 0.1, so `fraction` stops somewhere. */
  endless?: boolean;
}

export interface Reading {
  value?: Value;
  problem?: string;
}

/** More than anyone types, and still instant. */
export const MOST_DIGITS = 1024;
const MOST_DECIMALS = 300;
/** Where a fraction stops that would go on forever. */
const PLACES = 24;

const clean = (text: string) => text.trim().replace(/[\s_'’\u00a0\u202f]/g, "").replace(/^[−–]/, "-").replace(/^\+/, "");

export function readBinary(typed: string): Reading {
  let text = clean(typed).replaceAll(",", "");
  const negative = text.startsWith("-");
  if (negative) text = text.slice(1);
  text = text.replace(/^0b/i, "").replace(/(?<=^[01.]+)b$/i, "");
  if (!text || text === ".") return {};
  const other = text.match(/[^01.]/u)?.[0];
  if (other) {
    return { problem: /^[\d.]+$/.test(text) ? `Binary has only 0 and 1, and there is a ${other} in it. Is it a decimal number? Then use the other box.` : `Binary has only 0 and 1, and there is a “${other}” in it.` };
  }
  const [digits, fraction = "", more] = text.split(".");
  if (more !== undefined) return { problem: "There is more than one point in it." };
  if (digits.length + fraction.length > MOST_DIGITS) return { problem: `This is longer than ${MOST_DIGITS.toLocaleString("en-US")} digits.` };
  const whole = BigInt(`0b${digits || "0"}`);
  const kept = fraction.replace(/0+$/, "");
  return { value: finish(negative, whole, kept, digits || "0") };
}

export function readDecimal(typed: string): Reading {
  let text = clean(typed);
  const negative = text.startsWith("-");
  if (negative) text = text.slice(1);
  // "1,234.5" and "1,234" have commas between thousands. "70,5" has a decimal comma.
  if (/^\d{1,3}(,\d{3})+(\.\d*)?$/.test(text)) text = text.replaceAll(",", "");
  else if (/^\d*,\d+$/.test(text)) text = text.replace(",", ".");
  if (!text || text === ".") return {};
  if (!/^\d*\.?\d*$/.test(text)) return { problem: /^[\d.,]+$/.test(text) ? "This is not a number yet. Check the commas and the points." : "Type digits from 0 to 9, such as 165 or 5.625." };
  const [digits, decimals = ""] = text.split(".");
  if (digits.length + decimals.length > MOST_DECIMALS) return { problem: `This is longer than ${MOST_DECIMALS} digits.` };
  const whole = BigInt(digits || "0");
  // Double what is behind the point, and take what comes in front of it, until nothing is left.
  const full = 10n ** BigInt(decimals.length);
  let left = BigInt(decimals || "0");
  let fraction = "";
  // A fraction that ends has at most as many binary places as it has decimal ones.
  const ends = (left << BigInt(decimals.length)) % full === 0n;
  const places = ends ? decimals.length : PLACES;
  for (let place = 0; place < places && left; place++) {
    left *= 2n;
    fraction += left >= full ? "1" : "0";
    if (left >= full) left -= full;
  }
  const value = finish(negative, whole, fraction.replace(/0+$/, ""), whole.toString(2));
  if (!ends) {
    value.endless = true;
    value.decimal = `${value.negative || (negative && left) ? "-" : ""}${whole}.${decimals.replace(/0+$/, "")}`;
    value.fraction = fraction;
  }
  return { value };
}

function finish(negative: boolean, whole: bigint, fraction: string, digits: string): Value {
  const zero = whole === 0n && !fraction;
  // One binary place is one decimal place: 1/2 is 0.5, 1/4 is 0.25, 1/8 is 0.125.
  const decimals = fraction && `.${(BigInt(`0b${fraction}`) * 5n ** BigInt(fraction.length)).toString().padStart(fraction.length, "0")}`;
  return { negative: negative && !zero, whole, fraction, digits, decimal: `${negative && !zero ? "-" : ""}${whole}${decimals}` };
}

export const readEntry = ({ side, text }: Entry) => (side === "binary" ? readBinary(text) : readDecimal(text));

/** "10100101" becomes "1010 0101". The groups are counted from the point. */
export const inGroups = (digits: string, size = 4, gap = " ") => digits.replace(new RegExp(`\\B(?=(.{${size}})+$)`, "g"), gap);
const behind = (digits: string, size = 4) => digits.replace(new RegExp(`(.{${size}})(?=.)`, "g"), "$1 ");

/** As people read it. `plain` is for the clipboard, without gaps. */
export function writeBinary(value: Value, plain = false, digits = value.whole.toString(2)) {
  const fraction = value.fraction && `.${plain ? value.fraction : behind(value.fraction)}`;
  return `${value.negative ? (plain ? "-" : "−") : ""}${plain ? digits : inGroups(digits)}${fraction}${value.endless && !plain ? "…" : ""}`;
}

export function writeDecimal(decimal: string) {
  const [whole, decimals] = decimal.replace("-", "").split(".");
  return `${decimal.startsWith("-") ? "−" : ""}${inGroups(whole, 3, ",")}${decimals ? `.${decimals}` : ""}`;
}

/** Hex takes four binary digits at a time and octal three, so both are exact, with a fraction too. */
export function inBase(value: Value, base: 8 | 16) {
  const size = base === 16 ? 4 : 3;
  const fraction = value.fraction
    .padEnd(Math.ceil(value.fraction.length / size) * size, "0")
    .replace(new RegExp(`.{${size}}`, "g"), (part) => parseInt(part, 2).toString(base));
  return `${value.negative ? "−" : ""}${value.whole.toString(base)}${fraction && `.${fraction}`}${value.endless ? "…" : ""}`.toUpperCase();
}

export const widths = [4, 8, 16, 32, 64] as const;
export type Width = (typeof widths)[number];

export interface Signed {
  width: Width;
  /** The digits as a computer stores them. */
  pattern?: string;
  /** What they stand for when the first digit is the sign. */
  value?: bigint;
}

const fits = (number: bigint, width: number) => number >= -(1n << BigInt(width - 1)) && number < 1n << BigInt(width - 1);

/**
 * Two's complement, the way computers store whole numbers below zero. Digits that someone typed
 * are taken as they are, so 1111 1011 is −5 in 8 bits. A decimal number has to fit first.
 */
export function signed(value: Value, side: Side, chosen?: Width): Signed | undefined {
  if (value.fraction) return undefined;
  const typed = side === "binary" && !value.negative;
  const number = value.negative ? -value.whole : value.whole;
  // Zeros in front count: 0101 is a number with four digits.
  const length = Math.max(value.digits.length, 1);
  const width = chosen ?? widths.find((size) => (typed ? length <= size : fits(number, size)));
  if (!width) return undefined;
  if (typed ? value.whole.toString(2).length > width : !fits(number, width)) return { width };
  const bits = BigInt.asUintN(width, number);
  return { width, pattern: bits.toString(2).padStart(width, "0"), value: BigInt.asIntN(width, bits) };
}

export const signedRange = (width: Width) => {
  const top = 1n << BigInt(width - 1);
  return `−${inGroups(top.toString(), 3, ",")} to ${inGroups((top - 1n).toString(), 3, ",")}`;
};

const raised = (number: number) => String(number).replace(/./g, (sign) => "⁰¹²³⁴⁵⁶⁷⁸⁹"["0123456789".indexOf(sign)] ?? "⁻");

export interface Step {
  /** What is done, such as "1 × 2⁷". */
  sum: string;
  result: string;
  /** What the steps up to here make together. */
  total?: string;
}

const show = (number: bigint) => inGroups(number.toString(), 3, ",");

/** The place of every 1, from the left. */
export function addPlaces({ whole, fraction }: Value): Step[] {
  const size = fraction.length;
  const digits = whole.toString(2) + fraction;
  const first = digits.length - size - 1;
  let sum = 0n;
  const steps: Step[] = [];
  for (let index = 0; index < digits.length; index++) {
    if (digits[index] === "0") continue;
    const power = first - index;
    // Everything is counted in the smallest place there is, so no digit gets lost.
    const adds = 1n << BigInt(power + size);
    sum += adds;
    steps.push({ sum: `1 × 2${raised(power)}`, result: shared(adds, size), total: shared(sum, size) });
  }
  return steps;
}

/** `number` divided by 2 to the power of `size`, in decimal. */
function shared(number: bigint, size: number) {
  const fraction = size ? (number & ((1n << BigInt(size)) - 1n)).toString(2).padStart(size, "0").replace(/0+$/, "") : "";
  return writeDecimal(finish(false, number >> BigInt(size), fraction, "").decimal);
}

/** From the left: double what you have, and add the next digit. Only for the part before the point. */
export function doubleAndAdd({ whole }: Value): Step[] {
  let sum = 0n;
  return Array.from(whole.toString(2), (digit) => {
    const before = sum;
    sum = before * 2n + BigInt(digit);
    return { sum: `${show(before)} × 2 + ${digit}`, result: show(sum) };
  });
}

/** From decimal to binary: halve it, and write down what is left over. */
export function halve({ whole }: Value): (Step & { rest: string })[] {
  const steps = [];
  let left = whole;
  do {
    steps.push({ sum: `${show(left)} ÷ 2`, result: show(left / 2n), rest: String(left % 2n) });
    left /= 2n;
  } while (left);
  return steps;
}

/** "#101101" or "#d165", for a link that opens the page with a number in it. */
export const entryToHash = (side: Side, value: Value) => (side === "decimal" ? `#d${value.decimal}` : `#${value.negative ? "-" : ""}${value.digits}${value.fraction && `.${value.fraction}`}`);

export function entryFromHash(hash: string): Entry | undefined {
  const text = hash.slice(1);
  if (/^-?[01]+(\.[01]+)?$/.test(text) && text.length <= MOST_DIGITS + 2) return { side: "binary", text };
  if (/^d-?\d+(\.\d+)?$/.test(text) && text.length <= MOST_DECIMALS + 3) return { side: "decimal", text: text.slice(1) };
}
