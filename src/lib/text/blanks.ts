/** Characters that nobody sees. */

export interface Blank {
  id: string;
  code: number;
  name: string;
  /** Takes up room, or has no width at all. */
  wide: boolean;
  use: string;
}

export const blanks: readonly Blank[] = [
  { id: "hangul", code: 0x3164, name: "Blank letter", wide: true, use: "The best first try for names and empty messages. For a computer it is a letter, not a space." },
  { id: "braille", code: 0x2800, name: "Blank braille", wide: true, use: "The second try, when an app does not take the first one. Good for empty lines in a bio." },
  { id: "half", code: 0xffa0, name: "Narrow blank letter", wide: true, use: "For apps that know and refuse the wide one." },
  { id: "zero", code: 0x200b, name: "Zero width space", wide: false, use: "Has no width. It lets a long word or link break into two lines." },
  { id: "joiner", code: 0x2060, name: "Word joiner", wide: false, use: "Has no width. It keeps two words on the same line." },
  { id: "nbsp", code: 0xa0, name: "Space that does not break", wide: true, use: "Looks like a space, and keeps “10 kg” on one line. Most apps cut it off at the ends." },
];

export const writeCode = (code: number) => `U+${code.toString(16).toUpperCase().padStart(4, "0")}`;

const others: Record<number, string> = {
  0xad: "Soft hyphen", 0x34f: "Combining joiner", 0x61c: "Arabic letter mark", 0x115f: "Blank Korean start", 0x1160: "Blank Korean middle", 0x180e: "Mongolian separator",
  0x2002: "Half-width space", 0x2003: "Wide space", 0x2007: "Space as wide as a digit", 0x2009: "Thin space", 0x200a: "Hair space",
  0x200c: "Zero width non-joiner", 0x200d: "Zero width joiner", 0x200e: "Left to right mark", 0x200f: "Right to left mark", 0x2028: "Line separator", 0x2029: "Paragraph separator",
  0x202a: "Direction sign", 0x202b: "Direction sign", 0x202c: "Direction sign", 0x202d: "Direction sign", 0x202e: "Direction sign", 0x202f: "Narrow space that does not break", 0x205f: "Math space",
  0x2061: "Invisible function sign", 0x2062: "Invisible times", 0x2063: "Invisible comma", 0x2064: "Invisible plus", 0x2066: "Direction sign", 0x2067: "Direction sign", 0x2068: "Direction sign", 0x2069: "Direction sign", 0x3000: "Wide Asian space", 0xfeff: "Byte order mark",
};
const names = new Map<number, string>([...Object.entries(others).map(([code, name]) => [Number(code), name] as const), ...blanks.map(({ code, name }) => [code, name] as const)]);

/** Those that stand for a space. In a clean text they become a normal one. */
const spaces = /[\u00a0\u2000-\u200a\u202f\u205f\u3000\u1680]/u;
const hidden = /[\u00a0\u00ad\u034f\u061c\u115f\u1160\u1680\u17b4\u17b5\u180e\u2000-\u200f\u2028-\u202f\u205f-\u206f\u2800\u3000\u3164\ufeff\uffa0\u{e0000}-\u{e007f}]/u;

export interface Piece {
  text: string;
  /** Set for something that nobody sees. */
  hidden?: { code: string; name: string };
}

/** Cuts a text at everything that is hidden in it. Joiners inside of an emoji belong there. */
export function inspect(text: string): Piece[] {
  const pieces: Piece[] = [];
  const letters = Array.from(text);
  letters.forEach((letter, index) => {
    const code = letter.codePointAt(0)!;
    const inEmoji = (code === 0x200d && /\p{Extended_Pictographic}|\ufe0f|\p{Emoji_Modifier}/u.test(letters[index - 1] ?? "") && /\p{Extended_Pictographic}/u.test(letters[index + 1] ?? "")) || (code >= 0xe0000 && /[\u{1f3f4}\u{e0000}-\u{e007f}]/u.test(letters[index - 1] ?? ""));
    if (hidden.test(letter) && !inEmoji) pieces.push({ text: letter, hidden: { code: writeCode(code), name: names.get(code) ?? (spaces.test(letter) ? "Special space" : "Hidden sign") } });
    else if (pieces.length && !pieces.at(-1)!.hidden) pieces.at(-1)!.text += letter;
    else pieces.push({ text: letter });
  });
  return pieces;
}

export const clean = (pieces: readonly Piece[]) => pieces.map((piece) => (piece.hidden ? (spaces.test(piece.text) ? " " : "") : piece.text)).join("");
