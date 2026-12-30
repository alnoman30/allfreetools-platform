export type Direction = "up" | "down" | "left" | "right";
export type Below = (limit: number) => number;

export interface Tile {
  id: number;
  value: number;
  row: number;
  col: number;
  /** Where the tile comes from in this move, for the animation. */
  from: "start" | "slide" | "merge" | "new";
}

export interface Grid {
  size: number;
  tiles: readonly Tile[];
  /** Tiles that were joined in the last move. They slide under the new one, and leave with the next move. */
  gone: readonly Tile[];
  score: number;
  lastId: number;
}

export const GOAL = 2048;

const empty = (grid: Grid) => {
  const taken = new Set(grid.tiles.map(({ row, col }) => row * grid.size + col));
  return Array.from({ length: grid.size ** 2 }, (_, index) => index).filter((index) => !taken.has(index));
};

/** Puts a 2 on a free square, or a 4 one time in ten. */
function add(grid: Grid, from: Tile["from"], below: Below): Grid {
  const free = empty(grid);
  if (!free.length) return grid;
  const at = free[below(free.length)];
  const id = grid.lastId + 1;
  return { ...grid, lastId: id, tiles: [...grid.tiles, { id, value: below(10) === 0 ? 4 : 2, row: Math.floor(at / grid.size), col: at % grid.size, from }] };
}

export const newGrid = (size: number, below: Below): Grid => add(add({ size, tiles: [], gone: [], score: 0, lastId: 0 }, "start", below), "start", below);

/** Slides everything one way and joins equal neighbors, each tile once. Undefined when nothing moves. */
export function move(grid: Grid, direction: Direction, below: Below): Grid | undefined {
  const { size } = grid;
  const across = direction === "left" || direction === "right";
  const back = direction === "right" || direction === "down";
  const tiles: Tile[] = [];
  const gone: Tile[] = [];
  let { lastId, score } = grid;
  let moved = false;
  for (let line = 0; line < size; line++) {
    // The tiles of one row or column, starting at the edge they slide to.
    const place = (tile: Tile) => (across ? tile.col : tile.row);
    const queue = grid.tiles.filter((tile) => (across ? tile.row : tile.col) === line).sort((a, b) => (back ? place(b) - place(a) : place(a) - place(b)));
    let slot = 0;
    for (let index = 0; index < queue.length; index++, slot++) {
      const target = back ? size - 1 - slot : slot;
      const at = across ? { row: line, col: target } : { row: target, col: line };
      const tile = queue[index];
      const next = queue[index + 1];
      if (next?.value === tile.value) {
        gone.push({ ...tile, ...at, from: "slide" }, { ...next, ...at, from: "slide" });
        tiles.push({ id: ++lastId, value: tile.value * 2, ...at, from: "merge" });
        score += tile.value * 2;
        moved = true;
        index++;
      } else {
        if (place(tile) !== target) moved = true;
        tiles.push({ ...tile, ...at, from: "slide" });
      }
    }
  }
  return moved ? add({ size, tiles, gone, score, lastId }, "new", below) : undefined;
}

export const highest = (grid: Grid) => Math.max(0, ...grid.tiles.map((tile) => tile.value));

/** No free square, and no two equal neighbors. */
export function isStuck(grid: Grid) {
  if (grid.tiles.length < grid.size ** 2) return false;
  const values = new Map(grid.tiles.map((tile) => [tile.row * grid.size + tile.col, tile.value]));
  return grid.tiles.every(({ row, col, value }) => (col + 1 >= grid.size || values.get(row * grid.size + col + 1) !== value) && values.get((row + 1) * grid.size + col) !== value);
}

/** What has to be kept to go on later: the numbers, row by row, and the score. */
export const writeGrid = (grid: Grid) => {
  const cells = Array<number>(grid.size ** 2).fill(0);
  for (const tile of grid.tiles) cells[tile.row * grid.size + tile.col] = tile.value;
  return { cells, score: grid.score };
};

export function readGrid(size: number, kept: unknown): Grid | undefined {
  const { cells, score } = (kept ?? {}) as { cells?: unknown; score?: unknown };
  if (!Array.isArray(cells) || cells.length !== size ** 2 || typeof score !== "number" || !Number.isInteger(score) || score < 0) return undefined;
  if (!cells.every((value) => value === 0 || (Number.isInteger(value) && value >= 2 && value <= 2 ** 30 && Number.isInteger(Math.log2(value)))) || !cells.some(Boolean)) return undefined;
  const tiles = (cells as number[]).flatMap((value, index): Tile[] => (value ? [{ id: index + 1, value, row: Math.floor(index / size), col: index % size, from: "start" }] : []));
  return { size, tiles, gone: [], score, lastId: size ** 2 };
}
