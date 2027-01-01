/** The most someone could lift once, estimated from several lifts with less weight. */

export const formulas: readonly { name: string; of: (weight: number, reps: number) => number }[] = [
  { name: "Epley", of: (w, r) => w * (1 + r / 30) },
  { name: "Brzycki", of: (w, r) => (w * 36) / (37 - r) },
  { name: "Lombardi", of: (w, r) => w * r ** 0.1 },
  { name: "Mayhew", of: (w, r) => (100 * w) / (52.2 + 41.9 * Math.exp(-0.055 * r)) },
  { name: "O’Conner", of: (w, r) => w * (1 + r / 40) },
  { name: "Wathen", of: (w, r) => (100 * w) / (48.8 + 53.8 * Math.exp(-0.075 * r)) },
];

export const MAX_REPS = 12;

export function oneRepMax(weight: number, reps: number) {
  // Someone who lifted it once has no need for a formula.
  const all = formulas.map(({ name, of }) => ({ name, value: reps === 1 ? weight : of(weight, reps) }));
  const values = all.map((entry) => entry.value);
  return { all, value: values.reduce((sum, value) => sum + value, 0) / values.length, low: Math.min(...values), high: Math.max(...values) };
}

/** How often a part of the most can be lifted, by the formula of Epley turned round. */
export const repsAt = (percent: number) => Math.max(1, Math.round(30 * (100 / percent - 1)));

export type Weight = "lb" | "kg";
export const plates: Record<Weight, readonly number[]> = { lb: [45, 35, 25, 10, 5, 2.5], kg: [25, 20, 15, 10, 5, 2.5, 1.25] };
export const bars: Record<Weight, readonly number[]> = { lb: [45, 35], kg: [20, 15] };

/** The nearest weight that can be put on a bar, and the plates for one side. */
export function loadBar(weight: number, bar: number, unit: Weight) {
  const step = plates[unit].at(-1)! * 2;
  const total = Math.max(bar, bar + Math.round((weight - bar) / step) * step);
  let left = (total - bar) / 2;
  const side: number[] = [];
  for (const plate of plates[unit]) while (left >= plate - 1e-9 && side.length < 40) {
    side.push(plate);
    left -= plate;
  }
  return { total, side };
}
