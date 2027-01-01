/** Page numbers as people write them: "1-3, 7". Inside, pages are counted from 0. */

export function parsePages(text: string, count: number): number[] | { problem: string } {
  if (!text.trim()) return Array.from({ length: count }, (_, index) => index);
  const pages: number[] = [];
  for (const part of text.replace(/\s*(?:[-–—]|\bto\b)\s*/gi, "-").split(/[\s,;]+/).filter(Boolean)) {
    const match = /^(\d*)-(\d*)$|^(\d+)$/.exec(part);
    if (!match || part === "-") return { problem: `“${part}” is not a page. Write it like 1-3, 7.` };
    const [, from, to, one] = match;
    const first = Number(one ?? (from || 1));
    const last = Number(one ?? (to || count));
    const wrong = [first, last].find((page) => page < 1 || page > count);
    if (wrong !== undefined) return { problem: count === 1 ? "This file has 1 page." : `There is no page ${wrong}. This file has ${count} pages.` };
    for (let page = first, step = first <= last ? 1 : -1; page !== last + step; page += step) pages.push(page - 1);
  }
  return pages;
}

/** Nothing at all when it is the whole file in its own order. */
export function writePages(pages: readonly number[], count: number): string {
  if (pages.length === count && pages.every((page, place) => page === place)) return "";
  const parts: string[] = [];
  for (let start = 0; start < pages.length; ) {
    let end = start;
    const step = pages[start + 1] - pages[start];
    if (Math.abs(step) === 1) while (pages[end + 1] - pages[end] === step) end++;
    parts.push(end === start ? `${pages[start] + 1}` : end === start + 1 ? `${pages[start] + 1}, ${pages[end] + 1}` : `${pages[start] + 1}-${pages[end] + 1}`);
    start = end + 1;
  }
  return parts.join(", ");
}
