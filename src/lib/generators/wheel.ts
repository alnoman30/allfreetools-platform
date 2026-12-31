/** The sums behind the wheels. Angles are in degrees, clockwise, and 0 is at the pointer. */

export const mod = (value: number, by: number) => ((value % by) + by) % by;

/** The slice under the pointer, for a wheel of `count` equal slices that is turned by `angle`. */
export function sliceAt(angle: number, count: number) {
  return Math.min(count - 1, Math.floor((mod(-angle, 360) / 360) * count));
}

/**
 * How far to turn from `angle` until slice `at` is under the pointer. `part` says where in the
 * slice it stops, from 0 to 1. A negative direction turns the other way.
 */
export function wayTo(angle: number, at: number, part: number, count: number, turns: number, direction: 1 | -1) {
  const rest = mod((-(at + part) * 360) / count - angle, 360);
  return direction > 0 ? turns * 360 + rest : -turns * 360 + rest - 360;
}

/** Spreads the slices of each kind evenly around the wheel. */
export function spread<T extends string>(counts: Readonly<Record<T, number>>): T[] {
  const kinds = (Object.keys(counts) as T[]).filter((kind) => counts[kind] > 0);
  const total = kinds.reduce((sum, kind) => sum + counts[kind], 0);
  const used = new Map<T, number>();
  return Array.from({ length: total }, (_, index) => {
    // The kind that is furthest behind its fair share comes next.
    const late = (kind: T) => ((index + 1) * counts[kind]) / total - (used.get(kind) ?? 0);
    const next = kinds.reduce((best, kind) => (late(kind) > late(best) + 1e-9 ? kind : best));
    used.set(next, (used.get(next) ?? 0) + 1);
    return next;
  });
}

export const MOST_NUMBERS = 1000;

/** The numbers of a range. Undefined when the wheel cannot hold them. */
export function numbersOf(from: number, to: number, step: number): number[] | undefined {
  const [low, high] = from <= to ? [from, to] : [to, from];
  const count = Math.floor((high - low) / step) + 1;
  return count > MOST_NUMBERS ? undefined : Array.from({ length: count }, (_, index) => low + index * step);
}
