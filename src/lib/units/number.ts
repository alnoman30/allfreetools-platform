/** Reading and writing numbers for the converters. Pure functions, without the page. */

/** "auto" shows as many digits as are useful, the others are a fixed number of decimals. */
export type Decimals = "auto" | "0" | "1" | "2" | "3";

/**
 * A number as people type it: 1234.5, 1,234.5, 1.234,5 or 70,5. A comma that could be
 * either is read the American way, so 1,234 is one thousand and something.
 */
export function readNumber(text: string): number | undefined {
  let digits = text.replace(/[\s'’_]/g, "").replace(/^[−–]/, "-").replace(/^\+/, "");
  const point = digits.lastIndexOf(".");
  const comma = digits.lastIndexOf(",");
  if (comma >= 0) {
    // The mark that comes last is the decimal one. Groups of two are used in South Asia: 1,50,000.
    const groups = point >= 0 ? point > comma : /^-?[1-9]\d{0,2}(,\d{2,3})*,\d{3}$/.test(digits);
    digits = groups ? digits.replaceAll(",", "") : digits.replaceAll(".", "").replace(",", ".");
  }
  return /^-?(\d+\.?\d*|\.\d+)$/.test(digits) ? Number(digits) : undefined;
}

/** A result. Large ones on "auto" are whole numbers, the rest has five digits. */
export function writeResult(value: number, decimals: Decimals = "auto") {
  if (decimals !== "auto") return value.toLocaleString("en-US", { minimumFractionDigits: Number(decimals), maximumFractionDigits: Number(decimals) });
  if (value >= 100_000) return Math.round(value).toLocaleString("en-US");
  return value.toLocaleString("en-US", { maximumSignificantDigits: 5 });
}

/** What someone entered, with every digit they typed and none that the computer added. */
export function writeEntry(value: number) {
  return value.toLocaleString("en-US", { maximumSignificantDigits: 12 });
}
