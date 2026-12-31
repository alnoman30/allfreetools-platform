/** Board feet: 1 inch thick, 12 inches wide and 1 foot long. */

export interface Board {
  pieces: number;
  /** Inches */
  thickness: number;
  /** Inches */
  width: number;
  /** Feet */
  length: number;
}

/** `thin`: yards sell boards under 1 inch as if they were 1 inch thick. */
export const boardFeet = ({ pieces, thickness, width, length }: Board, thin = true) => (pieces * (thin ? Math.max(1, thickness) : thickness) * width * length) / 12;
export const cubicFeet = ({ pieces, thickness, width, length }: Board) => (pieces * thickness * width * length) / 144;

export interface Wood {
  name: string;
  /** Of dry wood, in pounds for a cubic foot. */
  pounds: number;
  color: string;
}

export const woods = {
  "red-oak": { name: "Red oak", pounds: 44, color: "#cf9a6b" },
  "white-oak": { name: "White oak", pounds: 47, color: "#c9a878" },
  maple: { name: "Hard maple", pounds: 44, color: "#e8cfa6" },
  walnut: { name: "Walnut", pounds: 38, color: "#7a5238" },
  cherry: { name: "Cherry", pounds: 35, color: "#b8693f" },
  poplar: { name: "Poplar", pounds: 28, color: "#d3cf9c" },
  pine: { name: "White pine", pounds: 25, color: "#ecc98a" },
  cedar: { name: "Red cedar", pounds: 23, color: "#b56a4c" },
} satisfies Record<string, Wood>;
export type WoodName = keyof typeof woods;

/** Quarters of an inch, as a lumberyard says it. */
export const quarters = ["4/4", "5/4", "6/4", "8/4", "10/4", "12/4", "16/4"] as const;

/** Sizes that every store has: thickness and width in inches, length in feet. */
export const usualBoards: readonly (readonly [thickness: number, width: number, length: number])[] = [
  [1, 4, 8],
  [1, 6, 8],
  [1, 8, 8],
  [1, 10, 10],
  [1, 12, 12],
  [2, 4, 8],
  [2, 4, 10],
  [2, 6, 10],
  [2, 8, 12],
  [2, 10, 12],
  [2, 12, 16],
  [4, 4, 8],
];
