/** Letters in many looks for bios and captions. All of them are characters of their own, so they can be pasted. */

import { restyle, toPlain as fromStyled, type LetterStyle } from "@/lib/text/styles";

export interface Font {
  id: string;
  name: string;
  write: (text: string) => string;
  /** Has only one size of letters, so going back to plain letters needs the text from before. */
  oneCase?: boolean;
  /** A line on top of the letters, which can have another look below it. */
  line?: boolean;
}

const SMALL = "abcdefghijklmnopqrstuvwxyz";
const LARGE = SMALL.toUpperCase();
const DIGITS = "0123456789";

const row = (from: number, length = 26) => Array.from({ length }, (_, index) => String.fromCodePoint(from + index));
const pairs = (plain: string, styled: readonly string[] | string) => Array.from(plain, (letter, index) => [letter, Array.from(styled)[index]] as const);

const smallCaps = new Map(pairs(SMALL, "ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ"));
const tinyLetters = "ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ";
const tiny = new Map([...pairs(SMALL, tinyLetters), ...pairs(LARGE, tinyLetters), ...pairs(DIGITS, "⁰¹²³⁴⁵⁶⁷⁸⁹")]);
const wide = new Map(row(0x21, 94).map((letter) => [letter, String.fromCodePoint(letter.codePointAt(0)! + 0xfee0)] as const));
const bubbles = new Map([...pairs(SMALL, row(0x24d0)), ...pairs(LARGE, row(0x24b6)), ...pairs(DIGITS, ["⓪", ...row(0x2460, 9)])]);
const darkBubbles = new Map([...pairs(SMALL, row(0x1f150)), ...pairs(LARGE, row(0x1f150)), ...pairs(DIGITS, ["⓿", ...row(0x2776, 9)])]);
const squares = new Map([...pairs(SMALL, row(0x1f130)), ...pairs(LARGE, row(0x1f130))]);

/** Back from every letter above. The small ones come first, so they win where both look the same. */
const back = new Map<string, string>();
for (const map of [smallCaps, tiny, wide, bubbles, darkBubbles, squares]) {
  for (const [plain, styled] of map) if (styled !== plain && !back.has(styled)) back.set(styled, plain);
}

const lines = { under: "\u0332", twice: "\u0333", wave: "\u0330", through: "\u0336" };
export const withoutLines = (text: string) => text.replace(/[\u0330\u0332\u0333\u0336]/g, "");

/** Back to letters from a keyboard. */
export const toPlain = (text: string) => fromStyled(Array.from(withoutLines(text), (letter) => back.get(letter) ?? letter).join(""));

const letters = (map: ReadonlyMap<string, string>) => (text: string) => Array.from(toPlain(text).normalize("NFD"), (letter) => map.get(letter) ?? letter).join("").normalize("NFC");
const style = (name: LetterStyle) => (text: string) => restyle(toPlain(text), name);
/** A line goes on top of whatever the letters look like. Bubbles and squares cannot carry one, so they turn plain. */
const line = (mark: string) => (text: string) =>
  Array.from(withoutLines(text), (letter) => (/\p{So}/u.test(letter) ? (back.get(letter) ?? letter) : letter))
    .join("")
    .replace(/[\p{L}\p{N}\p{P}]\p{M}*/gu, (letter) => letter + mark);

export const fonts: readonly Font[] = [
  { id: "bold", name: "Bold", write: style("boldSans") },
  { id: "cursive", name: "Cursive", write: style("boldScript") },
  { id: "italic", name: "Italic", write: style("italicSans") },
  { id: "small-caps", name: "Small caps", write: letters(smallCaps) },
  { id: "typewriter", name: "Typewriter", write: style("typewriter") },
  { id: "old-english", name: "Old English", write: style("blackletter") },
  { id: "bold-serif", name: "Bold with serifs", write: style("bold") },
  { id: "fine-cursive", name: "Fine cursive", write: style("script") },
  { id: "italic-serif", name: "Italic with serifs", write: style("italic") },
  { id: "tiny", name: "Tiny", write: letters(tiny), oneCase: true },
  { id: "wide", name: "Wide", write: letters(wide) },
  { id: "bold-old-english", name: "Bold Old English", write: style("boldBlackletter") },
  { id: "bold-italic", name: "Bold italic", write: style("boldItalicSans") },
  { id: "outline", name: "Outline", write: style("outline") },
  { id: "bubbles", name: "Bubbles", write: letters(bubbles) },
  { id: "dark-bubbles", name: "Dark bubbles", write: letters(darkBubbles), oneCase: true },
  { id: "squares", name: "Squares", write: letters(squares), oneCase: true },
  { id: "underlined", name: "Underlined", write: line(lines.under), line: true },
  { id: "double-line", name: "Double underline", write: line(lines.twice), line: true },
  { id: "wavy", name: "Wavy line", write: line(lines.wave), line: true },
  { id: "crossed-out", name: "Crossed out", write: line(lines.through), line: true },
];

/** Names, tags and links only work in plain letters. */
const working = /([@#][\p{L}\p{N}_.]+|(?:https?:\/\/|www\.)\S+|[\w-]+(?:\.[\w-]+)*\.(?:com|net|org|io|co|me|shop|store|link|bio|uk|us)\b(?:\/\S*)?)/gu;

/** Writes a text in another look, but leaves @names, #tags and links as they are. */
export function dress(font: Font, text: string) {
  const parts = text.split(working);
  // A tag that stands alone was chosen on purpose.
  if (parts.every((part, index) => index % 2 || !part.trim())) return font.write(text);
  return parts.map((part, index) => (index % 2 ? part : font.write(part))).join("");
}

/** What Instagram takes. It does not say how it counts letters like these, so both ways are looked at. */
export const limits = { bio: 150, caption: 2200 } as const;
/** In the feed, a caption is cut about here. */
export const CAPTION_FOLD = 125;

export function measure(text: string) {
  return { letters: Array.from(text).length, units: text.length };
}
