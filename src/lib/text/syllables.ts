import { exceptions } from "@/data/syllables";

/** How many syllables an English word has: first the list of difficult words, then the spelling. */

const listed = new Map(Object.entries(exceptions).flatMap(([count, words]) => words.split(" ").map((word) => [word, Number(count)] as const)));

/** Endings and pairs of vowels that change the count, as [pattern, change]. */
const rules: readonly (readonly [RegExp, number])[] = [
  // The silent e: "time", "times" and "timed", but "table", "added" and "horses".
  [/[^aeiouy]e$/, -1],
  [/[^aeiouylr]le$/, 1],
  [/(?:[^aeiouylr]l|[^aeiouysxzcg]|[^sc]h)es$/, -1],
  [/[^aeiouylr]les$/, 1],
  [/[^aeiouydt]ed$/, -1],
  [/[aeiouy][^aeiouy]e(?:ly|ment|ments|ful|less|ness)$/, -1],
  // Two vowels that are said one after the other: "radio", "area", "being", "quiet".
  [/[^cgstx]i[ao]/, 1],
  [/[aeiouy]ing/, 1],
  [/[^gq]ua[^r]/, 1],
  [/[^p]eo[^u]/, 1],
  [/[^aeioucfghstr]ier$/, 1],
  [/iet/, 1],
  [/[ei]um$|[^cgtx]ious$|uous/, 1],
  [/[dnr]ea$|rea[lt][eio]/, 1],
  [/[st]hms?$|sms?$/, 1],
];
function guess(word: string): number {
  if (word.length < 3) return 1;
  const groups = word.replace(/^y(?=[aeiou])/, "").match(/[aeiouy]+/g)?.length ?? 1;
  return Math.max(1, rules.reduce((sum, [pattern, change]) => (pattern.test(word) ? sum + change : sum), groups));
}

const onlyLetters = (text: string) => text.toLowerCase().replace(/[^a-z]/g, "");

function countPlain(word: string): number {
  const found = listed.get(word);
  if (found) return found;
  // "Employees" is not in the list, but "employee" is.
  if (word.length > 4 && word.endsWith("s") && !word.endsWith("ss") && listed.has(word.slice(0, -1))) return listed.get(word.slice(0, -1))! + (/(?:[sxz]|[cs]h|[cg]e|se|ze)$/.test(word.slice(0, -1)) ? 1 : 0);
  return guess(word);
}

const ones = [2, 1, 1, 1, 1, 1, 1, 2, 1, 1, 1, 3, 1, 2, 2, 2, 2, 3, 2, 2];
const tens = [0, 0, 2, 2, 2, 2, 2, 3, 2, 2];
/** "26" is said "twenty-six". */
function countNumber(value: number): number {
  if (value < 20) return ones[value];
  if (value < 100) return tens[Math.floor(value / 10)] + (value % 10 ? ones[value % 10] : 0);
  for (const [size, name] of [[1_000_000_000, 2], [1_000_000, 2], [1000, 2], [100, 2]] as const) if (value >= size) return countNumber(Math.floor(value / size)) + name + (value % size ? countNumber(value % size) : 0);
  return 0;
}
/** Years are said in two halves: "nineteen ninety-nine". */
const countYear = (value: number) => countNumber(Math.floor(value / 100)) + (value % 100 ? (value % 100 < 10 ? 1 : 0) + countNumber(value % 100) : 2);

/** One word as it is written, with its punctuation, hyphens and apostrophes. */
export function syllablesIn(written: string): number {
  let sum = 0;
  // The last letter of "résumé" is not silent.
  const spoken = /é[^\p{L}]*$/u.test(written.normalize("NFC"));
  for (const part of written.normalize("NFD").replace(/\p{M}/gu, "").replace(/’/g, "'").split(/[-–—/]+/)) {
    const digits = part.replace(/,(?=\d{3})/g, "").match(/\d+/g);
    if (digits) {
      for (const digit of digits) {
        const value = Number(digit);
        if (value < 1_000_000_000_000) sum += digit.length === 4 && !part.includes(",") && ((value >= 1100 && value < 2000) || value >= 2010) && value < 2100 ? countYear(value) : countNumber(value);
      }
      continue;
    }
    const [, base = part, end = ""] = /^(.*?[a-z])((?:n't|'(?:ve|ll|d|re|s|m|t))?)[^a-z]*$/i.exec(part) ?? [];
    const word = onlyLetters(base);
    if (!word) continue;
    // Letters that are said one by one, such as TV and USB.
    if (/^[A-Z]{2,5}$/.test(base.replace(/[^A-Za-z]/g, "")) && !/[AEIOUY]/.test(base)) sum += Array.from(word).reduce((total, letter) => total + (letter === "w" ? 3 : 1), 0);
    else sum += spoken ? word.match(/[aeiouy]+/g)!.length : countPlain(word);
    const ending = end.toLowerCase();
    if (ending === "n't" ? /[^aeiour]$/.test(word) && word !== "ca" && word !== "wo" : /'(?:ve|ll|d)$/.test(ending) ? /[^aeiouywr]$/.test(word) || (ending === "'ve" && /r$/.test(word)) : ending === "'s" && /(?:[sxz]|[cs]h|[cgsz]e)$/.test(word)) sum++;
  }
  return sum;
}

export interface CountedWord {
  text: string;
  count: number;
}

/** The words of each line, with their syllables. */
export const countLines = (text: string): CountedWord[][] =>
  text.split("\n").map((line) => line.split(/\s+/).flatMap((word) => {
    const count = syllablesIn(word);
    return count ? [{ text: word, count }] : [];
  }));

/** How easy a text is to read, by Rudolf Flesch. 100 is very easy and 0 is very hard. */
export const readingEase = (syllables: number, words: number, sentences: number) => 206.835 - 1.015 * (words / sentences) - 84.6 * (syllables / words);

export function sayEase(score: number) {
  if (score >= 80) return "Easy";
  if (score >= 60) return "Plain English";
  if (score >= 50) return "Fairly hard";
  if (score >= 30) return "Hard";
  return "Very hard";
}
