/** Puts things with a length, a width and a height on a flat picture, seen from the side and a little from above. */

export type Spot = readonly [x: number, y: number, z: number];
export type Flat = readonly [x: number, y: number];

const rad = (degrees: number) => (degrees * Math.PI) / 180;

export interface View {
  /** The picture of one point. */
  at: (spot: Spot) => Flat;
  /** Picture units for a foot. */
  scale: number;
}

/** Makes everything in `spots` fit into the box. */
export function look(spots: readonly Spot[], { turn, tilt = 28, width, height, pad }: { turn: number; tilt?: number; width: number; height: number; pad: number }): View {
  const [cos, sin, up, down] = [Math.cos(rad(turn)), Math.sin(rad(turn)), Math.cos(rad(tilt)), Math.sin(rad(tilt))];
  const flat = ([x, y, z]: Spot): Flat => [x * cos - y * sin, (x * sin + y * cos) * down - z * up];
  const all = spots.map(flat);
  const xs = all.map(([x]) => x);
  const ys = all.map(([, y]) => y);
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const scale = Math.min((width - 2 * pad) / (right - left || 1), (height - 2 * pad) / (bottom - top || 1));
  return {
    scale,
    at: (spot) => {
      const [x, y] = flat(spot);
      return [width / 2 + (x - (left + right) / 2) * scale, height / 2 + (y - (top + bottom) / 2) * scale];
    },
  };
}

/** Positive when the corners run clockwise in the picture. Sides that face away run the other way. */
export const facing = (corners: readonly Flat[]) => corners.reduce((sum, [x, y], index) => {
  const [nextX, nextY] = corners[(index + 1) % corners.length];
  return sum + x * nextY - nextX * y;
}, 0);

export const path = (corners: readonly Flat[]) => `M${corners.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`;
export const between = (a: Spot, b: Spot, part: number): Spot => [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part, a[2] + (b[2] - a[2]) * part];
