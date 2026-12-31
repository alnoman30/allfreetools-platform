/** Stone and sand for paths, drives and beds. */

export type Material = "crushed-stone" | "pea-gravel" | "river-rock" | "crusher-run" | "decomposed-granite" | "marble-chips" | "lava-rock" | "riprap" | "sand";

export interface MaterialRule {
  name: string;
  use: string;
  /** US tons in a loose cubic yard. Sellers give slightly different numbers, so these are round. */
  tons: number;
  /** What is usually added because it gets thinner when it is packed, in percent. */
  pack?: number;
}

export const materials: Record<Material, MaterialRule> = {
  "crushed-stone": { name: "Crushed stone", use: "Drives, drainage", tons: 1.35 },
  "pea-gravel": { name: "Pea gravel", use: "Paths, play areas", tons: 1.3 },
  "river-rock": { name: "River rock", use: "Beds, dry creeks", tons: 1.4 },
  "crusher-run": { name: "Crusher run", use: "Base under stone", tons: 1.6, pack: 25 },
  "decomposed-granite": { name: "Decomposed granite", use: "Firm paths", tons: 1.4, pack: 25 },
  "marble-chips": { name: "Marble chips", use: "White beds", tons: 1.3 },
  "lava-rock": { name: "Lava rock", use: "Beds, light to carry", tons: 0.7 },
  riprap: { name: "Riprap", use: "Slopes, banks", tons: 1.35 },
  sand: { name: "Sand", use: "Under pavers", tons: 1.4 },
};

export const POUNDS_PER_TON = 2000;
export const KG_PER_TON = 907.18474;
/** The size of a bag in most US stores, in cubic feet. */
export const BAG = 0.5;

export interface Load {
  /** Of the finished bed, in cubic feet. */
  bed: number;
  /** With what is added for packing, in cubic feet. */
  cubicFeet: number;
  cubicYards: number;
  tons: number;
  bags: number;
}

/** Area in square feet, depth in feet. */
export function gravelFor({ area, depth, tons, pack = 0 }: { area: number; depth: number; tons: number; pack?: number }): Load {
  const bed = area * depth;
  const cubicFeet = bed * (1 + pack / 100);
  const cubicYards = cubicFeet / 27;
  return { bed, cubicFeet, cubicYards, tons: cubicYards * tons, bags: Math.ceil(cubicFeet / BAG - 1e-9) };
}
