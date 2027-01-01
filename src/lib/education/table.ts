/** The times tables. */

export const sizes = [10, 12, 15, 20] as const;
export type Size = (typeof sizes)[number];
export type Pattern = "none" | "squares" | "even" | "threes" | "fives";
export type Gaps = "few" | "half" | "all";

export const patterns: readonly { value: Pattern; label: string; note?: string; fits: (a: number, b: number) => boolean }[] = [
  { value: "none", label: "No pattern", fits: () => false },
  { value: "squares", label: "Squares", note: "A number times itself. They run down the middle, and both halves beside them are the same.", fits: (a, b) => a === b },
  { value: "even", label: "Even numbers", note: "One even number is enough to make the answer even. So three out of four answers are even.", fits: (a, b) => (a * b) % 2 === 0 },
  { value: "threes", label: "Multiples of 3", note: "Add the digits of such a number, and you get a multiple of 3 again: 84 is 8 + 4 = 12.", fits: (a, b) => (a * b) % 3 === 0 },
  { value: "fives", label: "Multiples of 5", note: "They all end in 0 or 5.", fits: (a, b) => (a * b) % 5 === 0 },
];

/** A way to work it out without the chart. */
export function trickFor(n: number): string {
  const tricks: Record<number, string> = {
    1: "Any number times 1 stays the same.",
    2: "Double the number. 2 × 7 is 7 + 7 = 14.",
    3: "Double the number and add it once more. 3 × 7 is 14 + 7 = 21.",
    4: "Double it, and double it again. 4 × 7: 14, then 28.",
    5: "Take half of it times 10. 5 × 7 is half of 70, so 35.",
    6: "Take 5 times the number and add it once more. 6 × 7 is 35 + 7 = 42.",
    7: "Split the 7 into 5 and 2. 7 × 8 is 40 + 16 = 56.",
    8: "Double it three times. 8 × 7: 14, 28, 56.",
    9: "Take 10 times the number and take it away once. 9 × 7 is 70 − 7 = 63. Up to 90, the two digits add up to 9.",
    10: "Put a zero behind the number. 10 × 7 is 70.",
    11: "Up to 9, write the digit twice. 11 × 7 is 77.",
    12: "Take 10 times and 2 times the number. 12 × 7 is 70 + 14 = 84.",
  };
  if (tricks[n]) return tricks[n];
  if (n === 20) return "Double it and put a zero behind it. 20 × 7 is 140.";
  if (n === 19) return "Take 20 times the number and take it away once. 19 × 7 is 140 − 7 = 133.";
  return `Take 10 times and ${n - 10} times the number. ${n} × 7 is 70 + ${(n - 10) * 7} = ${n * 7}.`;
}

/** Where one answer stands on the chart: 24 is 2 × 12, 3 × 8, 4 × 6 and the same the other way round. */
export function waysTo(answer: number, size: number) {
  return Array.from({ length: size }, (_, index) => index + 1).filter((a) => answer % a === 0 && answer / a <= size).map((a) => [a, answer / a] as const);
}

export const cellKey = (a: number, b: number) => a * 100 + b;

/** The answers that are left out for practice. `row` keeps it to one table. */
export function makeGaps(size: number, gaps: Gaps, row: number | undefined, below: (limit: number) => number): readonly number[] {
  const cells = Array.from({ length: size * size }, (_, index) => [Math.floor(index / size) + 1, (index % size) + 1] as const).filter(([a]) => !row || a === row);
  if (gaps === "all") return cells.map(([a, b]) => cellKey(a, b));
  const count = Math.max(1, Math.round(cells.length * (gaps === "few" ? 0.25 : 0.5)));
  // Some cells of the mixed deck, put back into the order in which people read.
  const mixed = [...cells];
  for (let index = mixed.length - 1; index > 0; index--) {
    const other = below(index + 1);
    [mixed[index], mixed[other]] = [mixed[other], mixed[index]];
  }
  return mixed.slice(0, count).map(([a, b]) => cellKey(a, b)).sort((a, b) => a - b);
}
