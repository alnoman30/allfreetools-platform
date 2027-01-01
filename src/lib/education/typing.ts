import { numberBits, sentences, words } from "@/data/typing";

/** The rules of the typing test. Nothing in here knows about the page. */

export type Kind = "words" | "sentences" | "numbers" | "own";
/** One word is five letters with their spaces, so that long and short words count alike. */
export const WORD = 5;
/** The average of 168,000 people in a study by Aalto University and the University of Cambridge (2018). */
export const AVERAGE = 52;

/** Numbers that look random and are the same for the same seed, so a text can be typed again. */
function dice(seed: number) {
  let state = seed >>> 0;
  return (limit: number) => {
    state = (state + 0x6d2b79f5) >>> 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return Math.floor((((mixed ^ (mixed >>> 14)) >>> 0) / 4294967296) * limit);
  };
}

/** Signs that no keyboard types at once, such as curly quotes, become the plain ones. */
export const plainSigns = (text: string) =>
  text
    .replace(/[\u2018\u2019\u201a\u2032]/g, "'")
    .replace(/[\u201c\u201d\u201e\u2033]/g, '"')
    .replace(/[\u2013\u2014\u2212]/g, "-")
    .replaceAll("\u2026", "...")
    .replace(/[\u200b\u200c\u200d\u2060\ufeff]/g, "");

export const OWN_MOST = 1500;
export const ownWords = (text: string) => plainSigns(text).split(/\s+/).filter(Boolean).slice(0, OWN_MOST);

/** More words than anyone can type in the longest test. */
export function makeWords(kind: Exclude<Kind, "own">, seed: number, count: number): string[] {
  const below = dice(seed);
  const out: string[] = [];
  if (kind === "sentences") {
    let order: number[] = [];
    while (out.length < count) {
      // Each sentence comes once before any of them comes again.
      if (!order.length) order = sentences.map((_, index) => index);
      out.push(...sentences[order.splice(below(order.length), 1)[0]].split(" "));
    }
    return out;
  }
  while (out.length < count) {
    const word = words[below(words.length)];
    if (out.slice(-12).includes(word)) continue;
    if (kind === "numbers" && out.length % 2) out.push(...numberBits[below(numberBits.length)].replace(/[#~]/g, (sign) => String(1 + below(sign === "#" ? 9 : 5))).split(" "));
    else out.push(word);
  }
  return out;
}

/** Words that hold the letters someone missed, for practice. */
export function wordsWith(letters: readonly string[], seed: number, count: number): string[] {
  const below = dice(seed);
  const wanted = letters.map((letter) => letter.toLowerCase());
  const pool = words.filter((word) => wanted.some((letter) => word.includes(letter)));
  // Enough words to choose from, whatever the letters are.
  if (pool.length < 4) pool.push(...words.slice(0, 20));
  // The more of the letters a word has, the more often it comes.
  const often = pool.flatMap((word) => Array<string>([...word].filter((letter) => wanted.includes(letter)).length ** 2 || 1).fill(word));
  const out: string[] = [];
  while (out.length < count) {
    const word = often[below(often.length)];
    if (!out.slice(-Math.min(8, pool.length - 1)).includes(word)) out.push(word);
  }
  return out;
}

/** One letter that was typed. */
export interface Hit {
  /** Milliseconds since the first one. */
  at: number;
  expected: string;
  ok: boolean;
}

export interface Typed {
  /** The words behind the cursor, as they were typed. */
  done: readonly string[];
  now: string;
  hits: readonly Hit[];
  /** On the clock of the page. */
  begun?: number;
}

export const untyped: Typed = { done: [], now: "", hits: [] };

/** More letters than that behind a word are not taken. */
const EXTRA = 8;

/**
 * What the hidden field holds: one space, then the word as far as it is typed. When the
 * space is gone, someone went back over the beginning of the word.
 */
export function readField(state: Typed, field: string, text: readonly string[], now: number): Typed {
  if (!field.startsWith(" ")) {
    if (state.now) return { ...state, now: "" };
    // Back into the word before, but only if something in it is wrong.
    const last = state.done.length - 1;
    return last >= 0 && state.done[last] !== text[last] ? { ...state, done: state.done.slice(0, -1), now: state.done[last] } : state;
  }
  const next = plainSigns(field.slice(1));
  if (next.length <= state.now.length && !next.includes(" ")) return { ...state, now: next };
  const begun = state.begun ?? now;
  const done = [...state.done];
  const hits = [...state.hits];
  const common = next.startsWith(state.now) ? state.now.length : 0;
  // A phone may replace a whole word at once. Only letters that are new count.
  let word = common ? state.now : "";
  const known = common ? 0 : state.now.length;
  const at = now - begun;
  for (const [index, letter] of [...next.slice(common)].entries()) {
    const goal = text[done.length];
    if (goal === undefined) break;
    if (letter === " ") {
      if (!word) continue;
      if (done.length < text.length - 1) hits.push({ at, expected: goal[word.length] ?? " ", ok: word.length >= goal.length });
      done.push(word);
      word = "";
      continue;
    }
    if (word.length >= goal.length + EXTRA) continue;
    if (index >= known) hits.push({ at, expected: goal[word.length] ?? " ", ok: goal[word.length] === letter });
    word += letter;
  }
  return { done, now: word, hits, begun };
}

/** The end of a text of one's own: the last word stands there without a mistake, or was left with a space. */
export const atEnd = (state: Typed, text: readonly string[]) => text.length > 0 && (state.done.length >= text.length || (state.done.length === text.length - 1 && state.now === text.at(-1)));

export interface Result {
  /** Words a minute, from words without a mistake only. */
  speed: number;
  /** The same with everything that was typed. */
  raw: number;
  /** Part of the letters that were right at once, from 0 to 100. */
  exact: number;
  letters: number;
  wrong: number;
  wordsRight: number;
  wordsWrong: number;
  seconds: number;
}

export function measure(state: Typed, text: readonly string[], milliseconds: number): Result {
  let good = 0;
  let wordsRight = 0;
  state.done.forEach((word, index) => {
    if (word !== text[index]) return;
    wordsRight++;
    // The space after the last word of a text is never typed.
    good += word.length + (index < text.length - 1 ? 1 : 0);
  });
  const goal = text[state.done.length] ?? "";
  if (goal.startsWith(state.now)) good += state.now.length;
  const minutes = Math.max(milliseconds, 1) / 60_000;
  const wrong = state.hits.filter((hit) => !hit.ok).length;
  const letters = state.hits.length;
  return {
    speed: Math.round(good / WORD / minutes),
    raw: Math.round(letters / WORD / minutes),
    exact: letters ? Math.round(((letters - wrong) / letters) * 1000) / 10 : 100,
    letters,
    wrong,
    wordsRight,
    wordsWrong: state.done.length - wordsRight,
    seconds: milliseconds / 1000,
  };
}

/** The speed over time. Each point looks at a few seconds around it, because single seconds jump too much. */
export function speedLine(hits: readonly Hit[], seconds: number): { second: number; speed: number; wrong: number }[] {
  const count = Math.max(2, Math.floor(seconds));
  const reach = Math.max(1.5, seconds / 16);
  return Array.from({ length: count }, (_, index) => {
    const second = index + 1;
    const from = Math.max(0, second - 0.5 - reach);
    const to = Math.min(seconds, second - 0.5 + reach);
    const inside = hits.filter((hit) => hit.at / 1000 >= from && hit.at / 1000 < to && hit.ok).length;
    return { second, speed: Math.round(inside / WORD / ((to - from) / 60)), wrong: hits.filter((hit) => !hit.ok && Math.floor(hit.at / 1000) === index).length };
  });
}

/** How even the speed was: 100 means that every second was as fast as the others. */
export function evenness(line: readonly { speed: number }[]) {
  const middle = line.reduce((sum, { speed }) => sum + speed, 0) / line.length;
  if (!middle) return 0;
  const spread = Math.sqrt(line.reduce((sum, { speed }) => sum + (speed - middle) ** 2, 0) / line.length);
  return Math.max(0, Math.round((1 - spread / middle) * 100));
}

const signs: Record<string, string> = { "`~": "Backquote", "1!": "Digit1", "2@": "Digit2", "3#": "Digit3", "4$": "Digit4", "5%": "Digit5", "6^": "Digit6", "7&": "Digit7", "8*": "Digit8", "9(": "Digit9", "0)": "Digit0", "-_": "Minus", "=+": "Equal", "[{": "BracketLeft", "]}": "BracketRight", "\\|": "Backslash", ";:": "Semicolon", "'\"": "Quote", ",<": "Comma", ".>": "Period", "/?": "Slash", " ": "Space" };
const places = new Map(Object.entries(signs).flatMap(([pair, code]) => [...pair].map((sign, index) => [sign, { code, shift: index === 1 }] as const)));

/** The key that types a letter on an American keyboard. */
export function keyFor(letter: string): { code: string; shift: boolean } | undefined {
  if (/^[a-z]$/i.test(letter)) return { code: `Key${letter.toUpperCase()}`, shift: letter !== letter.toLowerCase() };
  return places.get(letter);
}

/** The keys that were missed most, the worst one first. */
export function hardKeys(hits: readonly Hit[]): { code: string; missed: number; of: number }[] {
  const keys = new Map<string, { code: string; missed: number; of: number }>();
  for (const { expected, ok } of hits) {
    const code = keyFor(expected)?.code;
    if (!code) continue;
    const entry = keys.get(code) ?? { code, missed: 0, of: 0 };
    keys.set(code, { code, missed: entry.missed + (ok ? 0 : 1), of: entry.of + 1 });
  }
  return [...keys.values()].filter((key) => key.missed).sort((a, b) => b.missed - a.missed || b.missed / b.of - a.missed / a.of);
}
