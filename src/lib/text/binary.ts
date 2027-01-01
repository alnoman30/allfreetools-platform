/** Text as bytes, the way computers store it today (UTF-8), and the bytes as numbers. */

export type Base = "2" | "16" | "10" | "8";

const width: Record<Base, number> = { "2": 8, "16": 2, "10": 0, "8": 3 };

export const writeByte = (byte: number, base: Base) => byte.toString(Number(base)).toUpperCase().padStart(width[base], "0");

export const bytesOf = (text: string) => Array.from(new TextEncoder().encode(text));

export const encode = (text: string, base: Base, gap = " ") => bytesOf(text).map((byte) => writeByte(byte, base)).join(base === "10" ? gap || " " : gap);

export interface Decoded {
  text?: string;
  problem?: string;
}

const digits: Record<Base, RegExp> = { "2": /^[01]+$/, "16": /^[0-9a-f]+$/i, "10": /^\d+$/, "8": /^[0-7]+$/ };
const only: Record<Base, string> = { "2": "Binary has only 0 and 1.", "16": "Hex has only 0 to 9 and A to F.", "10": "Type numbers from 0 to 255 with spaces between them.", "8": "Octal has only 0 to 7." };

/** Reads numbers with or without spaces between them. */
export function decode(typed: string, base: Base): Decoded {
  const text = typed.replace(/[,;]/g, " ").replace(/\b0[xb](?=\w)/gi, "").trim();
  if (!text) return {};
  const groups = text.split(/\s+/);
  if (!groups.every((group) => digits[base].test(group))) return { problem: only[base] };
  const size = width[base];
  let parts = groups;
  // One long row, or groups that were cut in the wrong places: only the digits count.
  if (size && groups.some((group) => group.length > size)) {
    const all = groups.join("");
    if (all.length % size) return { problem: base === "2" ? `One letter takes 8 digits. ${all.length % 8 === 1 ? "There is 1 digit" : `There are ${all.length % 8} digits`} too many, or ${8 - (all.length % 8)} missing.` : "The number of digits does not fit. One is missing, or there is one too many." };
    parts = all.match(new RegExp(`.{${size}}`, "g"))!;
  }
  const bytes = parts.map((part) => parseInt(part, Number(base)));
  if (bytes.some((byte) => byte > 255)) return { problem: "Each number has to be 255 or less." };
  const read = new TextDecoder().decode(new Uint8Array(bytes));
  return read.includes("\ufffd") ? { text: read, problem: "Some of these numbers are not letters. Check that none is missing." } : { text: read };
}

/** What to call a byte that is not a letter. */
export function nameByte(byte: number) {
  if (byte > 126) return byte === 127 ? "Delete" : "Part of a longer character";
  return ({ 0: "Nothing", 9: "Tab", 10: "New line", 13: "Return", 27: "Escape", 32: "Space" } as Record<number, string>)[byte] ?? (byte < 32 ? "Control sign" : undefined);
}
