import type { Below } from "./grid-2048";

export type Mark = "x" | "o";
/** Nine squares, row by row. */
export type Board = readonly (Mark | undefined)[];
export type Level = "easy" | "medium" | "hard";

export const emptyBoard: Board = Array<Mark | undefined>(9).fill(undefined);
export const other = (mark: Mark): Mark => (mark === "x" ? "o" : "x");

export const LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
] as const;

export type Result = { winner: Mark; line: readonly number[] } | { winner?: undefined };

/** Undefined while the game goes on. Without a winner, it is a draw. */
export function result(board: Board): Result | undefined {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) return { winner: board[a], line };
  }
  return board.every(Boolean) ? {} : undefined;
}

export const place = (board: Board, at: number, mark: Mark): Board => board.map((square, index) => (index === at ? mark : square));
const free = (board: Board) => board.flatMap((square, index) => (square ? [] : [index]));

/** The square that ends the game for a side, if there is one. */
const finish = (board: Board, mark: Mark) => free(board).filter((at) => result(place(board, at, mark))?.winner === mark);

const known = new Map<string, number>();

/** How the game ends if both sides play their best: above 0 is good for the mark, and more when it is quicker. */
function worth(board: Board, mark: Mark): number {
  const end = result(board);
  if (end) return end.winner ? (end.winner === mark ? 1 : -1) * (1 + free(board).length) : 0;
  const key = `${mark}${board.map((square) => square ?? "-").join("")}`;
  const seen = known.get(key);
  if (seen !== undefined) return seen;
  const best = Math.max(...free(board).map((at) => -worth(place(board, at, mark), other(mark))));
  known.set(key, best);
  return best;
}

/**
 * The square the computer picks. Easy picks any. Medium sees a win or a threat that is one
 * move away. Hard looks at every game that is possible, and cannot lose.
 */
export function choose(board: Board, mark: Mark, level: Level, below: Below): number {
  const pick = (squares: readonly number[]) => squares[below(squares.length)];
  const open = free(board);
  if (level === "easy") return pick(open);
  if (level === "medium") {
    const wins = finish(board, mark);
    const threats = finish(board, other(mark));
    return pick(wins.length ? wins : threats.length ? threats : open);
  }
  const values = open.map((at) => -worth(place(board, at, mark), other(mark)));
  const best = Math.max(...values);
  return pick(open.filter((_, index) => values[index] === best));
}
