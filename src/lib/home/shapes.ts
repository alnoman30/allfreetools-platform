/** Flat shapes for rooms, walls and yards. All lengths are in feet. */

export type Shape = "rectangle" | "l-shape" | "circle" | "triangle" | "trapezoid";
export type Point = readonly [x: number, y: number];

export interface ShapeRule {
  name: string;
  /** The lengths it needs, in the order of the fields. */
  fields: readonly string[];
  /** What the drawing shows before anything is typed. */
  sample: readonly number[];
}

export const shapes: Record<Shape, ShapeRule> = {
  rectangle: { name: "Rectangle", fields: ["Length", "Width"], sample: [12, 10] },
  "l-shape": { name: "L-shape", fields: ["Length", "Width", "Corner length", "Corner width"], sample: [20, 14, 8, 6] },
  circle: { name: "Circle", fields: ["Diameter"], sample: [12] },
  triangle: { name: "Triangle", fields: ["Base", "Height"], sample: [14, 10] },
  trapezoid: { name: "Trapezoid", fields: ["Long side", "Short side", "Height"], sample: [16, 10, 9] },
};

export function areaOf(shape: Shape, [a = 0, b = 0, c = 0, d = 0]: readonly number[]) {
  if (shape === "circle") return (Math.PI * a * a) / 4;
  if (shape === "triangle") return (a * b) / 2;
  if (shape === "trapezoid") return ((a + b) / 2) * c;
  return shape === "l-shape" ? a * b - c * d : a * b;
}

/** The way around. A triangle and a trapezoid can lean, so their height alone does not tell. */
export function edgeOf(shape: Shape, [a = 0, b = 0]: readonly number[]) {
  if (shape === "circle") return Math.PI * a;
  return shape === "rectangle" || shape === "l-shape" ? 2 * (a + b) : undefined;
}

/** Says when the numbers do not go together. */
export function shapeProblem(shape: Shape, [a = 0, b = 0, c = 0, d = 0]: readonly number[]) {
  return shape === "l-shape" && (c >= a || d >= b) ? "The corner that is missing has to be smaller than the whole." : undefined;
}

/** The corners, clockwise from the upper left. A circle has none. */
export function cornersOf(shape: Shape, [a = 0, b = 0, c = 0, d = 0]: readonly number[]): readonly Point[] {
  switch (shape) {
    case "triangle":
      return [[a * 0.38, 0], [a, b], [0, b]];
    case "trapezoid": {
      const wide = Math.max(a, b);
      return [[(wide - b) / 2, 0], [(wide + b) / 2, 0], [(wide + a) / 2, c], [(wide - a) / 2, c]];
    }
    case "l-shape":
      return [[0, 0], [a - c, 0], [a - c, d], [a, d], [a, b], [0, b]];
    default:
      return [[0, 0], [a, 0], [a, b], [0, b]];
  }
}

/** Sides of 1, 2, 5, 10 … for the squares in a plan, so that they stay large enough to see. */
export function squareSide(perFoot: number, least = 13) {
  for (let size = 1; ; size *= 10) for (const step of [1, 2, 5]) if (step * size * perFoot >= least) return step * size;
}
