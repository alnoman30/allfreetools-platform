/** International Morse code, as in ITU-R M.1677. */

export const morse: Readonly<Record<string, string>> = {
  A: ".-", B: "-...", C: "-.-.", D: "-..", E: ".", F: "..-.", G: "--.", H: "....", I: "..", J: ".---", K: "-.-", L: ".-..", M: "--",
  N: "-.", O: "---", P: ".--.", Q: "--.-", R: ".-.", S: "...", T: "-", U: "..-", V: "...-", W: ".--", X: "-..-", Y: "-.--", Z: "--..",
  "0": "-----", "1": ".----", "2": "..---", "3": "...--", "4": "....-", "5": ".....", "6": "-....", "7": "--...", "8": "---..", "9": "----.",
  ".": ".-.-.-", ",": "--..--", ":": "---...", "?": "..--..", "'": ".----.", "-": "-....-", "/": "-..-.", "(": "-.--.", ")": "-.--.-", '"': ".-..-.", "=": "-...-", "+": ".-.-.", "@": ".--.-.",
  // Not in the standard, but in wide use.
  "!": "-.-.--", "&": ".-...", ";": "-.-.-.", _: "..--.-", $: "...-..-",
};

const letters = new Map(Object.entries(morse).map(([letter, code]) => [code, letter]));

export interface Sign {
  letter: string;
  /** Dots and dashes. Missing when there is no code for the letter. */
  code?: string;
}

/** Words of signs. Accents are left out, because é is sent as e. */
export function toSigns(text: string): Sign[][] {
  return text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, "-")
    .toUpperCase()
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => Array.from(word, (letter) => ({ letter, code: morse[letter] })));
}

/** One space between letters and a slash between words. */
export const writeMorse = (words: readonly (readonly Sign[])[]) =>
  words
    .map((word) => word.flatMap((sign) => sign.code ?? []).join(" "))
    .filter(Boolean)
    .join(" / ");

/** Reads the many ways in which people type dots and dashes. */
export function fromMorse(text: string): { text: string; unknown: string[] } {
  const unknown: string[] = [];
  const words = text
    .replace(/[·•∙*]/g, ".")
    .replace(/[–—−_‐‑]/g, "-")
    .replace(/[|\n]/g, "/")
    .split(/\/|\s{3,}/)
    .map((word) =>
      word
        .split(/\s+/)
        .filter(Boolean)
        .map((code) => {
          const letter = letters.get(code);
          if (!letter) unknown.push(code);
          return letter ?? "?";
        })
        .join(""),
    );
  return { text: words.filter(Boolean).join(" "), unknown };
}

export const letterOf = (code: string) => letters.get(code);

/** The length of a dot in milliseconds. The word PARIS takes 50 of them. */
export const dotLength = (wordsPerMinute: number) => 1200 / wordsPerMinute;

export interface Beep {
  /** In dots, from the start. */
  at: number;
  length: 1 | 3;
  /** The word and the letter it belongs to. */
  word: number;
  sign: number;
}

/** When each sound begins: one dot of silence between signs, three between letters and seven between words. */
export function schedule(words: readonly (readonly Sign[])[]): { beeps: Beep[]; length: number } {
  const beeps: Beep[] = [];
  let at = 0;
  words.forEach((word, wordIndex) => {
    word.forEach((sign, signIndex) => {
      if (!sign.code) return;
      for (const mark of sign.code) {
        const length = mark === "-" ? 3 : 1;
        beeps.push({ at, length, word: wordIndex, sign: signIndex });
        at += length + 1;
      }
      at += 2;
    });
    at += 4;
  });
  const last = beeps.at(-1);
  return { beeps, length: last ? last.at + last.length : 0 };
}
