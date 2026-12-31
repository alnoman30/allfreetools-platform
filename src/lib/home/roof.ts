/** Roofs with the same slope on all sides. Lengths are in feet, and the pitch is inches of rise in 12 inches. */

export type RoofKind = "gable" | "hip" | "shed";

export interface Roof {
  kind: RoofKind;
  /** Of the house, along the ridge. */
  length: number;
  width: number;
  overhang: number;
  pitch: number;
}

/** How much larger a roof is than the ground below it: 1.118 for 6 in 12. */
export const slopeFactor = (pitch: number) => Math.hypot(pitch, 12) / 12;
export const degrees = (pitch: number) => (Math.atan(pitch / 12) * 180) / Math.PI;

export function measureRoof({ kind, length, width, overhang, pitch }: Roof) {
  const slope = pitch / 12;
  const factor = slopeFactor(pitch);
  const long = length + 2 * overhang;
  const wide = width + 2 * overhang;
  const run = (kind === "hip" ? Math.min(long, wide) : wide) / (kind === "shed" ? 1 : 2);
  return {
    area: long * wide * factor,
    factor,
    rise: run * slope,
    ridge: kind === "gable" ? long : kind === "hip" ? Math.abs(long - wide) : 0,
    hips: kind === "hip" ? 4 * run * Math.sqrt(2 + slope * slope) : 0,
    /** The level edges at the bottom, and for a shed roof also the one at the top. */
    eaves: kind === "hip" ? 2 * (long + wide) : 2 * long,
    /** The edges that go up. */
    rakes: kind === "gable" ? 4 * run * factor : kind === "shed" ? 2 * run * factor : 0,
  };
}
export type RoofSize = ReturnType<typeof measureRoof>;

/** One square is 100 square feet of roof. */
export const SQUARE = 100;
/** A roll of No. 15 felt covers four squares, and half of that where two layers are needed. */
const FELT = 4;
const NAILS_PER_SQUARE = 2;
const DRIP_EDGE = 10;

export interface Shopping {
  squares: number;
  bundles: number;
  felt: number;
  nails: number;
}

export function shopFor({ area, waste, perSquare, pitch }: { area: number; waste: number; perSquare: number; pitch?: number }): Shopping {
  const squares = (area / SQUARE) * (1 + waste / 100);
  const up = (value: number) => Math.ceil(value - 1e-9);
  return {
    squares,
    bundles: up(squares * perSquare),
    felt: up(squares / (pitch !== undefined && pitch < 4 ? FELT / 2 : FELT)),
    nails: up(squares * NAILS_PER_SQUARE),
  };
}
export const dripPieces = (feet: number) => Math.ceil(feet / DRIP_EDGE - 1e-9);
