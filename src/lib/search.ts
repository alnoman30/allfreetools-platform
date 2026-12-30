import { categories } from "@/data/categories";
import type { Tool } from "@/data/types";
import { toolsByName } from "@/lib/tools";

/**
 * Search over names, formats, tasks and everyday words. It forgives small
 * spelling slips ("clesius to farenheit" finds Celsius to Fahrenheit). It runs on the device, so
 * results appear while typing. When the catalog outgrows the browser, keep this
 * signature and call the API instead.
 */

const STOP_WORDS = new Set(["a", "an", "and", "the", "to", "too", "into", "from", "for", "my", "of", "in", "with", "file", "files", "tool", "tools", "online"]);

/** What people type, and the word our data uses. */
const SYNONYMS: Record<string, string> = {
  photo: "image",
  photos: "image",
  picture: "image",
  pictures: "image",
  pic: "image",
  jpeg: "jpg",
  doc: "word",
  docx: "word",
  xls: "excel",
  xlsx: "excel",
  ppt: "powerpoint",
  pptx: "powerpoint",
  shrink: "compress",
  reduce: "compress",
  smaller: "compress",
  join: "merge",
  combine: "merge",
  cut: "trim",
  movie: "video",
  song: "audio",
  sound: "audio",
  music: "audio",
};

interface Entry {
  tool: Tool;
  name: string[];
  /** The first word of what goes in, such as "pounds". */
  takes?: string;
  formats: string[];
  extra: string[];
  /** Whole keywords, such as "stone to kg". */
  phrases: Set<string>;
}

function words(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\p{L}\p{N}.+#]+/gu, " ")
    .split(" ")
    .filter(Boolean);
}

const categoryName = new Map<string, string>(categories.map((c) => [c.slug, c.name]));

const index: Entry[] = toolsByName.map((tool) => ({
  tool,
  name: words(tool.name),
  takes: words(tool.input.label)[0],
  formats: [...words(tool.input.label), ...words(tool.output.label), ...tool.accepts],
  phrases: new Set(tool.keywords.map((keyword) => words(keyword).join(" "))),
  extra: [...tool.keywords.flatMap(words), ...words(tool.description), ...words(categoryName.get(tool.category) ?? "")],
}));

/** Edits between two words, counting a swap of neighbors as one. Stops early past `max`. */
function distance(a: string, b: string, max: number) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let beforePrevious: number[] = [];
  let previous = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const current = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let value = Math.min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        value = Math.min(value, beforePrevious[j - 2] + 1);
      }
      current[j] = value;
      best = Math.min(best, value);
    }
    if (best > max) return max + 1;
    beforePrevious = previous;
    previous = current;
  }
  return previous[b.length];
}

function matchWord(query: string, candidates: string[], fuzzy: boolean) {
  let best = 0;
  for (const word of candidates) {
    if (word === query) return 1;
    if (word.startsWith(query)) best = Math.max(best, 0.8);
    else if (query.length > 3 && word.includes(query)) best = Math.max(best, 0.5);
    else if (fuzzy && query.length >= 3 && distance(query, word, query.length >= 6 ? 2 : 1) <= (query.length >= 6 ? 2 : 1)) {
      best = Math.max(best, 0.4);
    }
  }
  return best;
}

function scoreEntry(entry: Entry, terms: string[], fuzzy: boolean) {
  let total = 0;
  for (const [position, term] of terms.entries()) {
    const variants = SYNONYMS[term] ? [term, SYNONYMS[term]] : [term];
    let best = 0;
    for (const variant of variants) {
      best = Math.max(
        best,
        matchWord(variant, entry.name, fuzzy) * 10,
        matchWord(variant, entry.formats, fuzzy) * 5,
        matchWord(variant, entry.extra, fuzzy) * 3,
      );
    }
    if (best === 0) return 0;
    total += best;
    // "kg to lbs" should beat "lbs to kg": reward terms in the order typed. The same goes for
    // what a tool takes, so "pounds to kilograms" finds LBS to KG.
    if (position === 0 && (entry.name[0]?.startsWith(term) || entry.takes?.startsWith(term))) total += 4;
  }
  return total + (entry.tool.featured ? 0.5 : 0);
}

export interface SearchResult {
  tools: Tool[];
  /** True when nothing matched exactly and we allowed for spelling slips. */
  corrected: boolean;
}

export function searchTools(query: string, limit = Infinity): SearchResult {
  const all = words(query);
  const meaningful = all.filter((word) => !STOP_WORDS.has(word));
  const terms = meaningful.length ? meaningful : all;
  if (!terms.length) return { tools: [], corrected: false };

  const phrase = all.join(" ");
  const run = (fuzzy: boolean) =>
    index
      .map((entry) => ({ tool: entry.tool, score: scoreEntry(entry, terms, fuzzy), said: entry.phrases.has(phrase) }))
      .filter(({ score }) => score > 0)
      .map(({ tool, score, said }) => ({ tool, score: score + (said && terms.length > 1 ? 5 : 0) }))
      .sort((a, b) => b.score - a.score || a.tool.name.localeCompare(b.tool.name, "en"))
      .slice(0, limit)
      .map(({ tool }) => tool);

  const exact = run(false);
  if (exact.length) return { tools: exact, corrected: false };
  const close = run(true);
  return { tools: close, corrected: close.length > 0 };
}

export function fileExtension(fileName: string) {
  const dot = fileName.lastIndexOf(".");
  return dot > 0 ? fileName.slice(dot + 1).toLowerCase() : "";
}

export function acceptsExtension(tool: Tool, extension: string) {
  return tool.accepts.includes("*") || (extension !== "" && tool.accepts.includes(extension));
}

/** Tools that accept this file, judged by its extension only. The file is not read or sent. */
export function toolsForExtension(extension: string): Tool[] {
  return toolsByName
    .filter((tool) => acceptsExtension(tool, extension))
    .sort((a, b) => (a.featured ?? 99) - (b.featured ?? 99) || a.name.localeCompare(b.name, "en"));
}
