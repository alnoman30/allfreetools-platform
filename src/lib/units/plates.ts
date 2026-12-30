/** What to put on a barbell where the plates are in kilograms. */

export const BAR_KG = 20;
/** The usual set, up to competition size. */
const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25] as const;
/** The smallest step with one of the lightest plates on each side. */
const STEP = 2.5;
const MAX_KG = 500;

export type Plate = (typeof PLATES)[number];

export interface Load {
  /** The bar and all plates. */
  total: number;
  /** One side, the heaviest plate first. */
  side: Plate[];
}

/** The load that comes closest. Nothing for weights that nobody puts on a bar. */
export function loadBar(kg: number): Load | undefined {
  const total = Math.round(kg / STEP) * STEP;
  if (total < BAR_KG || total > MAX_KG) return undefined;
  let left = (total - BAR_KG) / 2;
  const side: Plate[] = [];
  for (const plate of PLATES) {
    for (; left >= plate; left -= plate) side.push(plate);
  }
  return { total, side };
}
