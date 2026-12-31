"use client";

import { useEffect, useEffectEvent, useRef, useState } from "react";
import { ArrowRight, Eraser, RotateCcw } from "lucide-react";

import type { Burst } from "@/components/games/confetti";
import { useGameKeys } from "@/components/games/controls";
import { GamePage, Keys, SquareStage, Verdict } from "@/components/games/frame";
import { Segmented, Setting } from "@/components/image/fields";
import { Button } from "@/components/ui/button";
import { play } from "@/lib/games/sounds";
import { choose, emptyBoard, other, place, result, type Board, type Level, type Mark } from "@/lib/games/tic-tac-toe";
import { randomBelow } from "@/lib/random";
import { cn } from "@/lib/utils";

type Mode = Level | "friend";
const modes = [
  { value: "easy", label: "Easy", note: "The computer picks any square." },
  { value: "medium", label: "Medium", note: "It takes a win and blocks yours." },
  { value: "hard", label: "Hard", note: "It never loses. A draw is a good result." },
  { value: "friend", label: "2 players", note: "Take turns on one screen." },
] as const;

const names = { x: "X", o: "O" } as const;
const colors = { x: "#f5a300", o: "#007a74" } as const;
const none = { x: 0, o: 0, draw: 0 };
/** Long enough to see that the computer takes its turn. */
const THINK = 480;

/** Three in a row, against the computer or a friend. */
export function TicTacToe() {
  const [mode, setMode] = useState<Mode>("medium");
  const [you, setYou] = useState<Mark>("x");
  const [board, setBoard] = useState<Board>(emptyBoard);
  /** The side that began this round. It changes every time, so both get the better start. */
  const [starter, setStarter] = useState<Mark>("x");
  const [scores, setScores] = useState(none);
  const [round, setRound] = useState(1);
  const [burst, setBurst] = useState<Burst>();
  const area = useRef<HTMLDivElement>(null);

  const alone = mode !== "friend";
  const placed = board.filter(Boolean).length;
  const turn = placed % 2 ? other(starter) : starter;
  const end = result(board);
  const waiting = alone && !end && turn !== you;
  const lost = Boolean(alone && end?.winner && end.winner !== you);

  function put(at: number, mark: Mark) {
    if (board[at] || end) return;
    const next = place(board, at, mark);
    setBoard(next);
    play(alone && mark !== you ? "answer" : "tap", { speed: mark === "x" || alone ? 1.15 : 0.9 });
    const over = result(next);
    if (!over) return;
    setScores({ ...scores, [over.winner ?? "draw"]: scores[over.winner ?? "draw"] + 1 });
    if (!over.winner) play("draw", { after: 0.3 });
    else if (alone && over.winner !== you) play("lose", { after: 0.35 });
    else {
      play("win", { after: 0.35 });
      setBurst({ id: round, colors: over.winner === "x" ? ["#ffc247", "#ffd985", "#f5a300", "#e5533a"] : ["#007a74", "#33a39c", "#8ad6d0", "#ffc247"], y: 0.6, count: 130 });
    }
  }

  const answer = useEffectEvent(() => put(choose(board, other(you), mode as Level, randomBelow), other(you)));
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(answer, THINK);
    return () => clearTimeout(timer);
  }, [waiting]);

  function next() {
    setBoard(emptyBoard);
    setStarter(other(starter));
    setRound(round + 1);
  }

  /** New rules, so the score starts again. */
  function restart(change: { mode?: Mode; you?: Mark } = {}) {
    setMode(change.mode ?? mode);
    setYou(change.you ?? you);
    setBoard(emptyBoard);
    setStarter("x");
    setScores(none);
    setRound(round + 1);
  }

  useGameKeys(area, (key) => {
    const step = { ArrowUp: -3, ArrowDown: 3, ArrowLeft: -1, ArrowRight: 1 }[key];
    if (/^[1-9]$/.test(key)) {
      // As on the number pad: 7 is at the top left.
      const at = [6, 7, 8, 3, 4, 5, 0, 1, 2][Number(key) - 1];
      if (!waiting) put(at, turn);
      return;
    }
    if (end && (key === " " || key === "Enter")) return next();
    if (!step) return false;
    const squares = [...area.current!.querySelectorAll<HTMLButtonElement>("[data-square]")];
    const now = squares.indexOf(document.activeElement as HTMLButtonElement);
    squares[now < 0 ? 4 : (now + step + 9) % 9].focus();
  });

  const who = (mark: Mark) => (alone ? (mark === you ? "You" : "Computer") : `Player ${names[mark]}`);
  const status = end ? (end.winner ? (alone ? (end.winner === you ? "You win!" : "The computer wins") : `${names[end.winner]} wins!`) : "It’s a draw") : waiting ? "The computer thinks…" : alone ? "Your turn" : `${names[turn]} to move`;

  return (
    <GamePage
     
      burst={burst}
      sample={() => play("tap")}
      options={
        <>
          <Segmented<Mode> label="Play against" value={mode} onChange={(value) => restart({ mode: value })} options={modes} className="basis-full sm:basis-100" />
          {alone && (
            <Segmented<Mark>
              label="You are"
              value={you}
              onChange={(value) => restart({ you: value })}
              options={[
                { value: "x", label: <Shape mark="x" still className="size-5" />, name: "Play as X" },
                { value: "o", label: <Shape mark="o" still className="size-5" />, name: "Play as O" },
              ]}
              className="w-32"
            />
          )}
        </>
      }
      stage={
        <SquareStage
          left={
            <>
              <p aria-live="polite" className="flex min-h-11 items-center gap-3 text-h4 font-semibold lg:mb-2 lg:text-h3">
                <span className="grid size-9 shrink-0 place-items-center rounded-control bg-brand-tint lg:bg-card">
                  <Shape key={`${end?.winner ?? turn}`} mark={end ? (end.winner ?? turn) : turn} className="size-6" muted={Boolean(end && !end.winner)} />
                </span>
                {status}
              </p>
              <dl className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-1">
                {(
                  [
                    ["x", who("x"), scores.x],
                    ["o", who("o"), scores.o],
                    ["draw", "Draws", scores.draw],
                  ] as const
                ).map(([side, name, score]) => (
                  <div key={side} className={cn("flex items-center justify-between gap-2 rounded-control border px-3 py-2 transition-colors duration-200 lg:bg-card lg:px-4 lg:py-3", !end && turn === side ? "border-brand-line bg-brand-tint" : "border-border lg:border-transparent")}>
                    <dt className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
                      {side !== "draw" && <Shape mark={side} className="size-4 shrink-0" still />}
                      <span className={cn("truncate", side !== "draw" && "max-[26rem]:sr-only")}>{name}</span>
                    </dt>
                    <dd key={score} className="bump text-h3 font-semibold tabular-nums">
                      {score}
                    </dd>
                  </div>
                ))}
              </dl>
            </>
          }
          right={
            <>
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
                <Button variant="outline" disabled={!placed} onClick={() => (end ? next() : (setBoard(emptyBoard), setRound(round + 1)))}>
                  {end ? <ArrowRight strokeWidth={1.75} /> : <Eraser strokeWidth={1.75} />}
                  {end ? "Next round" : "Clear board"}
                </Button>
                <Button variant="outline" disabled={!scores.x && !scores.o && !scores.draw} onClick={() => restart()}>
                  <RotateCcw strokeWidth={1.75} />
                  Reset score
                </Button>
              </div>
              <div className="mt-auto max-lg:hidden pointer-coarse:hidden">
                <Keys
                  rows={[
                    [["1", "–", "9"], "Number pad"],
                    [["Enter"], "Next round"],
                  ]}
                />
              </div>
            </>
          }
        >
          <div ref={area} data-board className={cn("relative aspect-square rounded-panel bg-[color-mix(in_oklab,var(--bg-brand)_26%,white)] p-[2.4%]", lost && "jolt [animation-delay:380ms]")}>
            <div role="group" aria-label="Board" className="grid size-full grid-cols-3 gap-[2.4%]">
              {board.map((square, at) => {
                const inLine = end?.winner ? end.line.indexOf(at) : -1;
                return (
                  <button
                    key={`${round}-${at}`}
                    type="button"
                    data-square
                    aria-label={`Row ${Math.floor(at / 3) + 1}, column ${(at % 3) + 1}, ${square ? names[square] : "empty"}`}
                    aria-disabled={Boolean(square) || Boolean(end) || waiting}
                    onClick={() => !waiting && put(at, turn)}
                    className={cn(
                      "group grid aspect-square place-items-center rounded-control bg-card shadow-[inset_0_-4px_0_rgb(16_24_40/0.07),0_1px_4px_rgb(16_24_40/0.1)] transition-colors duration-200 focus-visible:-outline-offset-4",
                      !square && !end && !waiting ? "cursor-pointer hover:bg-brand-tint" : "cursor-default",
                      inLine >= 0 && (end!.winner === "x" ? "bg-[#fff1cc]" : "bg-[#d7eeeb]"),
                    )}
                  >
                    {square ? (
                      <span
                        className={cn("size-[62%]", inLine >= 0 ? "hop" : end && "sag")}
                        style={{ "--tilt": `${((at * 5) % 7) * 4 - 12}deg`, animationDelay: inLine >= 0 ? `${340 + inLine * 110}ms` : `${360 + at * 45}ms` } as React.CSSProperties}
                      >
                        <Shape mark={square} className="size-full" />
                      </span>
                    ) : (
                      // What a click would put here.
                      !end && !waiting && <Shape mark={turn} still className="size-[62%] opacity-0 transition-opacity duration-120 group-hover:opacity-20 group-focus-visible:opacity-20 pointer-coarse:hidden" />
                    )}
                  </button>
                );
              })}
            </div>
            {end?.winner && <Strike line={end.line} color={colors[end.winner]} />}
            {end && (
              <Verdict tone={!end.winner ? "calm" : lost ? "lost" : "won"} title={status} delay={end.winner ? 1750 : 1050} className="bg-card/45">
                <p className="mt-1 text-muted-foreground">{!end.winner ? (mode === "hard" ? "Against this one, that is as good as a win." : "Nobody got three in a row.") : lost ? "Look out for two in a row." : alone ? (mode === "easy" ? "Ready for a harder one?" : "Well seen.") : "Three in a row."}</p>
                <Button className="mt-5 w-full" onClick={next}>
                  Next round
                </Button>
              </Verdict>
            )}
          </div>
        </SquareStage>
      }
      side={
        <Setting title="What the levels do">
          <dl className="grid gap-3 text-sm leading-5.5">
            {modes.map(({ value, label, note }) => (
              <div key={value}>
                <dt className="font-semibold">{label}</dt>
                <dd className="text-muted-foreground">{note}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-tertiary">X starts the first round. After that, you take turns.</p>
        </Setting>
      }
    >
      <Tips />
    </GamePage>
  );
}

/** The marks, drawn stroke by stroke. */
function Shape({ mark, className, still, muted }: { mark: Mark; className?: string; still?: boolean; muted?: boolean }) {
  const stroke = muted ? "var(--text-tertiary)" : colors[mark];
  return (
    <svg aria-hidden viewBox="0 0 48 48" fill="none" stroke={stroke} strokeWidth="8.5" strokeLinecap="round" className={className}>
      {mark === "x" ? (
        <>
          <path pathLength={1} d="M10 10 38 38" className={still ? undefined : "draw-in"} />
          <path pathLength={1} d="M38 10 10 38" className={still ? undefined : "draw-in [animation-delay:150ms]"} />
        </>
      ) : (
        <circle pathLength={1} cx="24" cy="24" r="15.5" transform="rotate(-90 24 24)" className={still ? undefined : "draw-in [animation-duration:380ms]"} />
      )}
    </svg>
  );
}

function Strike({ line, color }: { line: readonly number[]; color: string }) {
  const at = (square: number) => ({ x: (square % 3) * 100 + 50, y: Math.floor(square / 3) * 100 + 50 });
  const from = at(line[0]);
  const to = at(line[2]);
  const reach = 0.16;
  const [dx, dy] = [(to.x - from.x) * reach, (to.y - from.y) * reach];
  return (
    <svg aria-hidden viewBox="0 0 300 300" className="pointer-events-none absolute inset-0 z-10 size-full p-[2.4%]">
      <path pathLength={1} d={`M${from.x - dx} ${from.y - dy}L${to.x + dx} ${to.y + dy}`} stroke={color} strokeOpacity="0.85" strokeWidth="7" strokeLinecap="round" fill="none" className="draw-in [animation-delay:300ms] [animation-duration:420ms]" />
    </svg>
  );
}

const tips: readonly { title: string; body: string; cells: string; star: number }[] = [
  { title: "Start in a corner", body: "It leaves the other side the most ways to go wrong.", cells: "x........", star: 0 },
  { title: "Answer in the middle", body: "If someone starts in a corner, every other square can lose.", cells: "x...o....", star: 4 },
  { title: "Make two threats", body: "The other side can only block one of them.", cells: "x.o.o.x.x", star: 6 },
];

function Tips() {
  return (
    <section aria-labelledby="tips-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <h2 id="tips-title" className="text-h4 font-semibold">
        Three moves that win games
      </h2>
      <ol className="mt-4 grid gap-6 sm:grid-cols-3">
        {tips.map((tip, index) => (
          <li key={tip.title} className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-x-4 sm:block">
            <div aria-hidden className="grid max-w-36 grid-cols-3 gap-1 rounded-control bg-[color-mix(in_oklab,var(--bg-brand)_26%,white)] p-1.5">
              {[...tip.cells].map((cell, at) => (
                <span key={at} className={cn("grid aspect-square place-items-center rounded-chip", at === tip.star ? "bg-[#fff1cc]" : "bg-card")}>
                  {cell !== "." && <Shape mark={cell as Mark} still className="size-[64%]" />}
                </span>
              ))}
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
