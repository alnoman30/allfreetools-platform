"use client";

import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { RotateCcw, Undo2 } from "lucide-react";

import type { Burst } from "@/components/games/confetti";
import { ARROWS, useBests, useGameKeys, useSwipe } from "@/components/games/controls";
import { CountUp, GamePage, Keys, SquareStage, Tally, Verdict } from "@/components/games/frame";
import { Segmented, Setting } from "@/components/image/fields";
import { Row } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { GOAL, highest, isStuck, move, newGrid, readGrid, writeGrid, type Direction, type Grid, type Tile } from "@/lib/games/grid-2048";
import { play } from "@/lib/games/sounds";
import { randomBelow } from "@/lib/random";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

type Size = "3" | "4" | "5";
const sizes = [
  { value: "3", label: "3 × 3" },
  { value: "4", label: "4 × 4" },
  { value: "5", label: "5 × 5" },
] as const;
/** On nine squares, 2048 cannot be reached. */
const goalFor = (size: number) => (size === 3 ? 256 : GOAL);
const UNDOS = 20;

/** Every number has its own color, from quiet to loud. The last one is the prize. */
const looks: Record<number, [background: string, text: string]> = {
  2: ["#ffffff", "#16181d"],
  4: ["#fff1cc", "#16181d"],
  8: ["#ffd985", "#16181d"],
  16: ["#ffc247", "#16181d"],
  32: ["#ff9f45", "#16181d"],
  64: ["#cf4029", "#ffffff"],
  128: ["#cc2f67", "#ffffff"],
  256: ["#9a3fb0", "#ffffff"],
  512: ["#6b45d1", "#ffffff"],
  1024: ["#2f68dd", "#ffffff"],
  2048: ["#005a57", "#ffd676"],
};
const lookOf = (value: number) => looks[value] ?? (["#16181d", "#ffd676"] as const);
const party = ["#ffc247", "#ff9f45", "#e5533a", "#cc2f67", "#9a3fb0", "#2f68dd", "#007a74"];
/** The share of a tile that its number is high, by the number of digits. */
const letters = [0, 0.46, 0.44, 0.36, 0.28, 0.23, 0.19, 0.17];
/** Larger numbers sound higher, on five notes that always go well together. */
const steps = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];

interface Table {
  grid: Grid;
  /** The goal was reached, and the game goes on. */
  on: boolean;
  past: readonly { grid: Grid; on: boolean }[];
}

interface Kept {
  size?: unknown;
  games?: Record<string, { on?: unknown } | undefined>;
}

function read(text: string | null): Kept {
  try {
    return (JSON.parse(text ?? "{}") as Kept | null) ?? {};
  } catch {
    return {};
  }
}

/** The first game of a visit. It is drawn by chance, so it only exists in the browser. */
const firstGames = new Map<Size, Grid>();
function firstGame(size: Size) {
  if (!firstGames.has(size)) firstGames.set(size, newGrid(Number(size), randomBelow));
  return firstGames.get(size)!;
}
const never = () => () => undefined;

/** Slide the tiles, join equal ones, and make 2048. */
export function Game2048() {
  const [saved, save] = useSaved("allfreetools.2048");
  const kept = useMemo(() => read(saved), [saved]);
  const [bests, keepBest] = useBests("allfreetools.2048.best");
  const [chosen, setChosen] = useState<Size>();
  const size: Size = chosen ?? sizes.find(({ value }) => value === kept.size)?.value ?? "4";
  const [tables, setTables] = useState<Partial<Record<Size, Table>>>({});
  const first = useSyncExternalStore(never, () => firstGame(size), () => undefined);
  const table = useMemo<Table | undefined>(() => {
    if (tables[size]) return tables[size];
    const game = kept.games?.[size];
    const grid = readGrid(Number(size), game) ?? first;
    return grid && { grid, on: game?.on === true, past: [] };
  }, [tables, size, kept, first]);
  const [added, setAdded] = useState<{ id: number; amount: number }>();
  const [burst, setBurst] = useState<Burst>();
  const board = useRef<HTMLDivElement>(null);

  const goal = goalFor(Number(size));
  const best = bests[size] ?? 0;
  const top = table ? highest(table.grid) : 0;
  const won = Boolean(table && !table.on && top >= goal);
  const stuck = Boolean(table && !won && isStuck(table.grid));

  function set(next: Table) {
    setTables({ ...tables, [size]: next });
    save(JSON.stringify({ size, games: { ...kept.games, [size]: { ...writeGrid(next.grid), on: next.on } } }));
  }

  function go(direction: Direction) {
    if (!table || won || stuck) return;
    const grid = move(table.grid, direction, randomBelow);
    if (!grid) return;
    const amount = grid.score - table.grid.score;
    const joined = Math.max(0, ...grid.tiles.filter(({ from }) => from === "merge").map(({ value }) => value));
    set({ grid, on: table.on, past: [...table.past.slice(-UNDOS + 1), { grid: table.grid, on: table.on }] });
    keepBest(size, grid.score);
    if (amount) {
      setAdded({ id: grid.lastId, amount });
      play("join", { speed: 2 ** ((steps[Math.log2(joined) - 2] ?? 24) / 12), after: 0.05 });
      // A short tap in the hand, on phones that can.
      if (joined >= 32) navigator.vibrate?.(joined >= 256 ? 24 : 10);
    } else {
      play("tap", { volume: 0.55 });
    }
    if (!table.on && joined >= goal) {
      play("win", { after: 0.3 });
      setBurst({ id: grid.lastId, colors: party, y: 0.5, count: 150 });
    } else if (isStuck(grid)) play("lose", { after: 0.25 });
  }

  function start() {
    if (!table) return;
    // The game that was left can be brought back with Undo.
    set({ grid: newGrid(Number(size), randomBelow), on: false, past: [{ grid: table.grid, on: table.on }] });
    setAdded(undefined);
    play("tap");
  }

  function undo() {
    const last = table?.past.at(-1);
    if (!table || !last) return;
    // Nothing slides on the way back, the tiles just stand where they were.
    set({ grid: { ...last.grid, gone: [], tiles: last.grid.tiles.map((tile) => ({ ...tile, from: "slide" })) }, on: last.on, past: table.past.slice(0, -1) });
    setAdded(undefined);
    play("tap", { volume: 0.55, speed: 0.8 });
  }

  useGameKeys(board, (key) => {
    if (ARROWS[key]) go(ARROWS[key]);
    else if (key === "u") undo();
    else return false;
  });
  useSwipe(board, go);

  return (
    <GamePage
     
      burst={burst}
      sample={() => play("join")}
      options={
        <Segmented<Size>
          label="Board"
          value={size}
          onChange={(next) => {
            setChosen(next);
            setAdded(undefined);
            save(JSON.stringify({ ...kept, size: next }));
          }}
          options={sizes}
          className="flex-1 sm:max-w-76"
        />
      }
      stage={
        <SquareStage
          left={
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
              <Tally name="Score" value={table?.grid.score ?? 0} added={added} />
              <Tally name="Best" value={Math.max(best, table?.grid.score ?? 0)} tone="amber" />
            </div>
          }
          right={
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
                <Button onClick={start}>
                  <RotateCcw strokeWidth={2} />
                  New game
                </Button>
                <Button variant="outline" disabled={!table?.past.length} onClick={undo}>
                  <Undo2 strokeWidth={1.75} />
                  Undo
                </Button>
              </div>
              <div className="mt-auto max-lg:hidden pointer-coarse:hidden">
                <Keys
                  rows={[
                    [["←", "↑", "↓", "→"], "Slide"],
                    [["U"], "Undo"],
                  ]}
                />
              </div>
            </>
          }
        >
          <div ref={board} data-board className="@container relative aspect-square touch-none rounded-panel bg-[color-mix(in_oklab,var(--bg-brand)_26%,white)] p-[2.6%] select-none">
            <div role="img" aria-label={describe(table?.grid)} className="relative size-full [--gap:2.6cqw]">
              <div aria-hidden className="grid size-full gap-(--gap)" style={{ gridTemplateColumns: `repeat(${size}, 1fr)` }}>
                {Array.from({ length: Number(size) ** 2 }, (_, index) => (
                  <span key={index} className="rounded-[1.6cqw] bg-white/50" />
                ))}
              </div>
              {table && [...table.grid.gone.map((tile) => ({ tile, gone: true })), ...table.grid.tiles.map((tile) => ({ tile, gone: false }))].sort((a, b) => a.tile.id - b.tile.id).map(({ tile, gone }) => <Piece key={`${table.past.length ? "" : "first"}${tile.id}`} tile={tile} size={Number(size)} gone={gone} stuck={stuck} prize={won && tile.value >= goal} />)}
            </div>
            {won && table && (
              <Verdict tone="won" title={`You made ${goal}!`} delay={1150}>
                <p className="mt-1 text-muted-foreground">
                  With a score of <CountUp value={table.grid.score} delay={1300} className="font-semibold text-foreground" />
                </p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Button className="px-3 max-[23rem]:px-1 max-[23rem]:text-sm" onClick={() => set({ ...table, on: true })}>
                    Keep going
                  </Button>
                  <Button className="px-3 max-[23rem]:px-1 max-[23rem]:text-sm" variant="outline" onClick={start}>
                    New game
                  </Button>
                </div>
              </Verdict>
            )}
            {stuck && table && (
              <Verdict tone="lost" title="No moves left" delay={1000}>
                <p className="mt-1 text-[2.75rem] leading-13 font-semibold text-brand-text">
                  <CountUp value={table.grid.score} delay={1100} />
                </p>
                <p className="text-muted-foreground">{table.grid.score >= best ? "That is your best score so far." : `Your best score is ${best.toLocaleString("en-US")}.`}</p>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <Button className="px-3 max-[23rem]:px-1 max-[23rem]:text-sm" onClick={start}>
                    New game
                  </Button>
                  <Button className="px-3 max-[23rem]:px-1 max-[23rem]:text-sm" variant="outline" disabled={!table.past.length} onClick={undo}>
                    Undo
                  </Button>
                </div>
              </Verdict>
            )}
          </div>
        </SquareStage>
      }
      side={
        <Setting title="Best scores">
          <dl className="-my-3">
            {sizes.map(({ value, label }) => (
              <Row key={value} name={label} value={bests[value]?.toLocaleString("en-US") ?? "–"} />
            ))}
          </dl>
          <p className="mt-4 text-sm text-tertiary">Every board keeps its own game. On the small one, the goal is 256.</p>
        </Setting>
      }
    >
      <Tips />
    </GamePage>
  );
}

function Piece({ tile, size, gone, stuck, prize }: { tile: Tile; size: number; gone: boolean; stuck: boolean; prize: boolean }) {
  const [background, color] = lookOf(tile.value);
  const digits = String(tile.value).length;
  return (
    <span
      aria-hidden
      className={cn("absolute top-0 left-0 transition-transform duration-120 ease-out motion-reduce:transition-none", gone ? "z-0" : prize ? "z-2" : "z-1")}
      style={{ width: `calc((100% - ${size - 1} * var(--gap)) / ${size})`, height: `calc((100% - ${size - 1} * var(--gap)) / ${size})`, transform: `translate(calc(${tile.col} * (100% + var(--gap))), calc(${tile.row} * (100% + var(--gap))))` }}
    >
      {prize && <Rays />}
      <span
        className={cn(
          "relative grid size-full place-items-center rounded-[1.6cqw] font-semibold tracking-[-0.03em] tabular-nums shadow-[inset_0_-0.7cqw_0_rgb(16_24_40/0.11),inset_0_0.35cqw_0_rgb(255_255_255/0.5),0_0.4cqw_0.9cqw_rgb(16_24_40/0.12)]",
          gone ? "vanish" : stuck ? "sag" : prize ? "hop" : tile.from === "merge" ? "pop-join" : tile.from === "new" ? "pop-in [animation-delay:90ms]" : tile.from === "start" && "pop-in",
        )}
        style={
          {
            background,
            color,
            fontSize: `calc(${letters[digits] ?? 0.15} * 100cqw / ${size})`,
            // Each tile leans its own way, and they come loose from top to bottom.
            ...(stuck && { "--tilt": `${((tile.id * 37) % 15) - 7}deg`, animationDelay: `${120 + (tile.row * size + tile.col) * (420 / size ** 2)}ms` }),
          } as React.CSSProperties
        }
      >
        {tile.value}
      </span>
    </span>
  );
}

function Rays() {
  return (
    <svg viewBox="-100 -100 200 200" className="rays absolute -inset-[45%] size-[190%]">
      {Array.from({ length: 12 }, (_, index) => (
        <path key={index} d="M0 0-9-96H9Z" fill="#ffc247" fillOpacity="0.55" transform={`rotate(${index * 30})`} />
      ))}
    </svg>
  );
}

/** The board in words, row by row. */
function describe(grid?: Grid) {
  if (!grid) return "Board";
  const { cells } = writeGrid(grid);
  const rows = Array.from({ length: grid.size }, (_, row) => cells.slice(row * grid.size, (row + 1) * grid.size).map((value) => value || "empty").join(", "));
  return `Board, score ${grid.score}. ${rows.map((row, index) => `Row ${index + 1}: ${row}`).join(". ")}`;
}

const tips = [
  { title: "Pick a corner", body: "Keep your largest tile there, and do not move it again.", cells: [0, 0, 0, 0, 0, 0, 0, 0, 256, 0, 0, 0] },
  { title: "Build a row", body: "Line the next ones up beside it, from large to small.", cells: [0, 0, 0, 0, 0, 0, 0, 0, 256, 128, 64, 32] },
  { title: "Join from the end", body: "Then one small pair can run through the whole row.", cells: [0, 0, 0, 0, 0, 0, 0, 32, 256, 128, 64, 32] },
] as const;

function Tips() {
  return (
    <section aria-labelledby="tips-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <h2 id="tips-title" className="text-h4 font-semibold">
        How to get further
      </h2>
      <ol className="mt-4 grid gap-x-6 gap-y-6 sm:grid-cols-3">
        {tips.map((tip, index) => (
          <li key={tip.title} className="grid grid-cols-[7rem_minmax(0,1fr)] items-center gap-x-4 sm:block">
            <div aria-hidden className="@container rounded-control bg-[color-mix(in_oklab,var(--bg-brand)_26%,white)] p-1.5">
              <div className="grid grid-cols-4 gap-1">
                {tip.cells.map((value, at) => (
                  <span key={at} className="grid aspect-square place-items-center rounded-[0.1875rem] bg-white/50 text-[max(0.625rem,8.5cqw)] font-semibold tabular-nums" style={value ? { background: lookOf(value)[0], color: lookOf(value)[1] } : undefined}>
                    {value || ""}
                  </span>
                ))}
              </div>
            </div>
            <div className="sm:mt-3">
              <h3 className="font-semibold">
                {index + 1}. {tip.title}
              </h3>
              <p className="mt-0.5 text-sm leading-5.5 text-muted-foreground">{tip.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
