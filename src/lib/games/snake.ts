import type { Below, Direction } from "./grid-2048";

export interface Cell {
  x: number;
  y: number;
}

export interface Snake {
  cols: number;
  rows: number;
  /** Solid walls end the game. Open ones let the snake through to the other side. */
  walls: boolean;
  /** The head comes first. */
  body: readonly Cell[];
  /** Where the last piece was before this step, so the tail can glide. */
  left: Cell;
  heading: Direction;
  /** Turns that were pressed but not made yet. */
  turns: readonly Direction[];
  apple: Cell;
  score: number;
  /** "full" is the end that hardly anyone sees: no free square is left. */
  state: "ready" | "going" | "crashed" | "full";
}

const STEP: Record<Direction, Cell> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
const OPPOSITE: Record<Direction, Direction> = { up: "down", down: "up", left: "right", right: "left" };
const same = (a: Cell, b: Cell) => a.x === b.x && a.y === b.y;

function placeApple(cols: number, rows: number, body: readonly Cell[], below: Below): Cell | undefined {
  const taken = new Set(body.map(({ x, y }) => y * cols + x));
  const free = Array.from({ length: cols * rows }, (_, index) => index).filter((index) => !taken.has(index));
  if (!free.length) return undefined;
  const at = free[below(free.length)];
  return { x: at % cols, y: Math.floor(at / cols) };
}

export function newSnake(cols: number, rows: number, walls: boolean): Snake {
  const y = Math.floor(rows / 2);
  const x = Math.floor(cols / 4);
  return { cols, rows, walls, body: [{ x, y }, { x: x - 1, y }, { x: x - 2, y }], left: { x: x - 2, y }, heading: "right", turns: [], apple: { x: cols - 1 - x, y }, score: 0, state: "ready" };
}

/** Keeps up to two turns, so a quick U-turn around a corner is not lost. A turn back onto itself is ignored. */
export function turn(snake: Snake, direction: Direction): Snake {
  if (snake.state !== "ready" && snake.state !== "going") return snake;
  const last = snake.turns.at(-1) ?? snake.heading;
  if (snake.turns.length >= 2 || direction === last || direction === OPPOSITE[last]) return snake;
  return { ...snake, turns: [...snake.turns, direction] };
}

/** One square further. */
export function step(snake: Snake, below: Below): Snake {
  if (snake.state !== "going") return snake;
  const { cols, rows, body, apple } = snake;
  const [heading = snake.heading, ...turns] = snake.turns;
  let head: Cell = { x: body[0].x + STEP[heading].x, y: body[0].y + STEP[heading].y };
  const outside = head.x < 0 || head.y < 0 || head.x >= cols || head.y >= rows;
  if (outside && snake.walls) return { ...snake, heading, turns: [], state: "crashed" };
  if (outside) head = { x: (head.x + cols) % cols, y: (head.y + rows) % rows };
  const eats = same(head, apple);
  // The last piece moves away in this step, so its square is free unless the snake grows.
  if ((eats ? body : body.slice(0, -1)).some((piece) => same(piece, head))) return { ...snake, heading, turns: [], state: "crashed" };
  const tail = body[body.length - 1];
  const next = [head, ...(eats ? body : body.slice(0, -1))];
  if (!eats) return { ...snake, heading, turns, body: next, left: tail };
  const spot = placeApple(cols, rows, next, below);
  return { ...snake, heading, turns, body: next, left: tail, score: snake.score + 1, apple: spot ?? apple, state: spot ? "going" : "full" };
}
