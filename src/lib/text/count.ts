/** What can be counted in a text. */

/** One letter for people, however many codes it has: 👩‍🚀 and é count as one. */
const graphemes = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter("en", { granularity: "grapheme" }) : undefined;
export const splitLetters = (text: string): string[] => (graphemes ? Array.from(graphemes.segment(text), (part) => part.segment) : Array.from(text));

const wordPattern = /[\p{L}\p{N}]+(?:['’.\-_@][\p{L}\p{N}]+)*/gu;
export const listWords = (text: string) => text.match(wordPattern) ?? [];

export interface Counts {
  characters: number;
  withoutSpaces: number;
  words: number;
  sentences: number;
  paragraphs: number;
  lines: number;
}

export function countText(text: string): Counts {
  const letters = splitLetters(text);
  const words = listWords(text).length;
  return {
    characters: letters.length,
    withoutSpaces: letters.filter((letter) => letter.trim()).length,
    words,
    // A point inside of a number or a web address ends nothing.
    sentences: words ? Math.max(1, (text.trim().match(/[.!?…]+(?=["'”’)\]]*(?:\s|$))/g) ?? []).length + (/[.!?…]["'”’)\]]*$/.test(text.trim()) ? 0 : 1)) : 0,
    paragraphs: text.split(/\n\s*\n/).filter((part) => part.trim()).length,
    lines: text ? text.split("\n").length : 0,
  };
}

/** An adult reads about 238 words a minute without a sound, and says about 150. */
export const READING = 238;
export const SPEAKING = 150;

export function writeMinutes(words: number, speed: number) {
  const seconds = Math.round((words / speed) * 60);
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.floor(seconds / 60);
  return `${minutes} min${seconds % 60 ? ` ${seconds % 60} sec` : ""}`;
}

const link = /https?:\/\/[^\s]+|\b(?:[a-z\d-]+\.)+(?:com|org|net|io|co|gov|edu|app|dev|me|tv|ai|us|uk)\b(?:\/[^\s]*)?/gi;
const emoji = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;

/** How X counts: links are always 23, an emoji and letters outside of a few alphabets are 2. */
export function countForX(text: string) {
  const { sum } = measure(splitLetters(text), text);
  return sum;
}

const light = (code: number) => code <= 4351 || (code >= 8192 && code <= 8205) || (code >= 8208 && code <= 8223) || (code >= 8242 && code <= 8247);

function measure(letters: readonly string[], text: string) {
  const links = Array.from(text.matchAll(link), (match) => [match.index, match.index + match[0].length] as const);
  let at = 0;
  let sum = 0;
  const steps: number[] = [];
  for (const letter of letters) {
    const inside = links.find(([from, to]) => at >= from && at < to);
    if (inside) sum += at === inside[0] ? 23 : 0;
    else if (emoji.test(letter)) sum += 2;
    else for (const part of letter.normalize("NFC")) sum += light(part.codePointAt(0)!) ? 1 : 2;
    steps.push(sum);
    at += letter.length;
  }
  return { sum, steps };
}

export interface Limit {
  id: string;
  name: string;
  max: number;
  /** Counts like X does. */
  weighted?: boolean;
  /** Longer texts are cut in the results, but nothing stops you. */
  soft?: boolean;
}

export const limits: readonly Limit[] = [
  { id: "x", name: "X post", max: 280, weighted: true },
  { id: "instagram", name: "Instagram caption", max: 2200 },
  { id: "bio", name: "Instagram bio", max: 150 },
  { id: "linkedin", name: "LinkedIn post", max: 3000 },
  { id: "threads", name: "Threads post", max: 500 },
  { id: "bluesky", name: "Bluesky post", max: 300 },
  { id: "youtube", name: "YouTube title", max: 100 },
  { id: "title", name: "Google title", max: 60, soft: true },
  { id: "description", name: "Google description", max: 160, soft: true },
];

/** How much a text takes of a limit, and the place in the text where the limit is reached. */
export function against(text: string, { max, weighted }: Pick<Limit, "max" | "weighted">): { used: number; cut?: number } {
  const letters = splitLetters(text);
  const steps = weighted ? measure(letters, text).steps : undefined;
  const used = steps ? (steps.at(-1) ?? 0) : letters.length;
  if (used <= max) return { used };
  const keep = steps ? steps.findIndex((sum) => sum > max) : max;
  return { used, cut: letters.slice(0, keep).join("").length };
}

/** The 128 signs that fit into a text message without making it more expensive, and a few that count twice. */
const gsm = /^[@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&'()*+,\-./0-9:;<=>?¡A-ZÄÖÑÜ§¿a-zäöñüà^{}\\[~\]|€]*$/;

/** How many text messages a text is sent as. */
export function textMessages(text: string) {
  const simple = gsm.test(text);
  const size = simple ? text.length + (text.match(/[\^{}\\[~\]|€]/g) ?? []).length : text.length;
  const [one, more] = simple ? [160, 153] : [70, 67];
  return { simple, size, one, count: size === 0 ? 0 : size <= one ? 1 : Math.ceil(size / more) };
}

const small = new Set("a an the and or but nor of to in on at by for from with as is are was were be been being am it its this that these those i you he she we they me him her us them my your his our their not no so if than then there here do does did have has had will would can could should may might just about into over up out what which who when where how all any some more most other also only very s t re ve ll d m".split(" "));

/** The words that come up most often. The small ones, such as "the", say nothing about a text. */
export function topWords(text: string, amount: number) {
  const counts = new Map<string, number>();
  for (const word of listWords(text.replace(link, " "))) {
    const key = word.toLowerCase().replace(/’/g, "'");
    if (!small.has(key) && !small.has(key.replace(/'.*/, "")) && key.length > 1) counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts].map(([word, times]) => ({ word, times })).sort((a, b) => b.times - a.times || a.word.localeCompare(b.word)).slice(0, amount);
}
