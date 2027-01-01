/** Letters that look bold or written by hand. They are characters of their own in Unicode, so they can be pasted anywhere. */

interface Alphabet {
  /** Where A, a and 0 begin. */
  upper: number;
  lower: number;
  digit?: number;
  /** Letters that Unicode had before the others, at another place. */
  holes?: Readonly<Record<string, number>>;
}

export type LetterStyle = "bold" | "boldSans" | "boldItalic" | "boldItalicSans" | "italic" | "italicSans" | "script" | "boldScript" | "blackletter" | "boldBlackletter" | "outline" | "typewriter";

const alphabets: Record<LetterStyle, Alphabet> = {
  bold: { upper: 0x1d400, lower: 0x1d41a, digit: 0x1d7ce },
  boldSans: { upper: 0x1d5d4, lower: 0x1d5ee, digit: 0x1d7ec },
  boldItalic: { upper: 0x1d468, lower: 0x1d482, digit: 0x1d7ce },
  boldItalicSans: { upper: 0x1d63c, lower: 0x1d656, digit: 0x1d7ec },
  italic: { upper: 0x1d434, lower: 0x1d44e, holes: { h: 0x210e } },
  italicSans: { upper: 0x1d608, lower: 0x1d622 },
  script: { upper: 0x1d49c, lower: 0x1d4b6, holes: { B: 0x212c, E: 0x2130, F: 0x2131, H: 0x210b, I: 0x2110, L: 0x2112, M: 0x2133, R: 0x211b, e: 0x212f, g: 0x210a, o: 0x2134 } },
  boldScript: { upper: 0x1d4d0, lower: 0x1d4ea },
  blackletter: { upper: 0x1d504, lower: 0x1d51e, holes: { C: 0x212d, H: 0x210c, I: 0x2111, R: 0x211c, Z: 0x2128 } },
  boldBlackletter: { upper: 0x1d56c, lower: 0x1d586 },
  outline: { upper: 0x1d538, lower: 0x1d552, digit: 0x1d7d8, holes: { C: 0x2102, H: 0x210d, N: 0x2115, P: 0x2119, Q: 0x211a, R: 0x211d, Z: 0x2124 } },
  typewriter: { upper: 0x1d670, lower: 0x1d68a, digit: 0x1d7f6 },
};

/** All of them, also the ones at another place. */
const styled = /[\u{1d400}-\u{1d7ff}\u2102\u210a-\u210e\u2110-\u2112\u2115\u2119-\u211d\u2124\u2128\u212c-\u2131\u2133\u2134]/gu;

/** Back to plain letters. */
export const toPlain = (text: string) => text.replace(styled, (letter) => letter.normalize("NFKC")).normalize("NFC");

/** Turns every letter from A to Z into its sister in another style. Accents stay on top of it. */
export function restyle(text: string, style: LetterStyle) {
  const { upper, lower, digit, holes } = alphabets[style];
  let result = "";
  for (const letter of toPlain(text).normalize("NFD")) {
    const code = letter.codePointAt(0)!;
    if (holes?.[letter]) result += String.fromCodePoint(holes[letter]);
    else if (code >= 65 && code <= 90) result += String.fromCodePoint(upper + code - 65);
    else if (code >= 97 && code <= 122) result += String.fromCodePoint(lower + code - 97);
    else if (digit && code >= 48 && code <= 57) result += String.fromCodePoint(digit + code - 48);
    else result += letter;
  }
  return result;
}

/** Whether there is a letter in the text that has such a sister. */
export const canRestyle = (text: string) => /[A-Za-z]/.test(toPlain(text).normalize("NFD"));
