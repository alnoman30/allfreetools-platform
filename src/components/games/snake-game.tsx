"use client";

import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Pause, Play, RotateCcw } from "lucide-react";

import type { Burst } from "@/components/games/confetti";
import { ARROWS, useBests, useGameKeys, useSwipe } from "@/components/games/controls";
import { Chip, CountUp, GamePage, Keys, Verdict } from "@/components/games/frame";
import { SnakeEngine, type Speed, type View } from "@/components/games/snake-engine";
import { Segmented, Setting } from "@/components/image/fields";
import { Row } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import type { Direction } from "@/lib/games/grid-2048";
import { play } from "@/lib/games/sounds";

const speeds = [
  { value: "slow", label: "Slow" },
  { value: "normal", label: "Normal" },
  { value: "fast", label: "Fast" },
] as const;
const pad = [
  { direction: "up", name: "Up", Icon: ChevronUp, place: "col-start-2" },
  { direction: "left", name: "Left", Icon: ChevronLeft, place: "col-start-1 row-start-2" },
  { direction: "down", name: "Down", Icon: ChevronDown, place: "col-start-2 row-start-2" },
  { direction: "right", name: "Right", Icon: ChevronRight, place: "col-start-3 row-start-2" },
] as const;

/** Better than before. The very first game only counts when it was a good one. */
const isRecord = (score: number, best: number) => score > best && (best > 0 || score >= 10);

/** Steer, eat, and do not bite yourself. */
export function SnakeGame({ aside }: { aside: React.ReactNode }) {
  const [engine] = useState(() => new SnakeEngine());
  const view = useSyncExternalStore(engine.subscribe, engine.get, SnakeEngine.first);
  const [bests, keepBest] = useBests("allfreetools.snake.best");
  const [speed, setSpeed] = useState<Speed>("normal");
  const [walls, setWalls] = useState(true);
  /** The best score before this game, to know if it was beaten. */
  const [before, setBefore] = useState(0);
  const [burst, setBurst] = useState<Burst>();
  const board = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const key = `${speed}${walls ? "" : "-open"}`;
  const { phase, score } = view;
  const over = phase === "over" || phase === "full";
  const record = over && isRecord(score, before);

  const eat = useEffectEvent((eaten: number) => {
    play("eat", { speed: 1 + Math.min(0.5, eaten * 0.012) });
    navigator.vibrate?.(12);
  });
  const crash = useEffectEvent((end: View) => {
    const best = bests[key] ?? 0;
    setBefore(best);
    keepBest(key, end.score);
    if (end.phase === "over") {
      play("lose");
      navigator.vibrate?.([40, 40, 60]);
    }
    if (isRecord(end.score, best)) {
      const wait = end.farewell + 250;
      play("win", { after: wait / 1000 });
      setTimeout(() => setBurst({ id: end.id, colors: ["#ffc247", "#e5533a", "#007a74", "#4da352", "#8ad6d0"], y: 0.62, count: 140 }), wait);
    }
  });
  useEffect(() => {
    engine.listen(
      (eaten) => eat(eaten),
      (end) => crash(end),
    );
    return engine.attach(canvas.current!);
  }, [engine]);

  useEffect(() => {
    const away = () => engine.pause();
    const hide = () => document.hidden && engine.pause();
    window.addEventListener("blur", away);
    document.addEventListener("visibilitychange", hide);
    return () => {
      window.removeEventListener("blur", away);
      document.removeEventListener("visibilitychange", hide);
    };
  }, [engine]);

  function steer(direction: Direction) {
    engine.steer(direction);
  }
  function restart() {
    engine.reset();
    play("tap");
  }
  function press() {
    if (over) restart();
    else if (phase === "going") engine.pause();
    else engine.go();
  }

  useGameKeys(board, (pressed, event) => {
    if (ARROWS[pressed]) steer(ARROWS[pressed]);
    else if (pressed === " " || pressed === "p") {
      if (!event.repeat) press();
    } else return false;
  });
  useSwipe(board, steer, true);

  return (
    <GamePage
      aside={aside}
      burst={burst}
      sample={() => play("eat")}
      options={
        <>
          <Segmented<Speed>
            label="Speed"
            value={speed}
            onChange={(next) => {
              setSpeed(next);
              engine.reset({ speed: next });
            }}
            options={speeds}
            className="basis-full sm:basis-66"
          />
          <Segmented
            label="Walls"
            value={walls ? "on" : "off"}
            onChange={(next) => {
              setWalls(next === "on");
              engine.reset({ walls: next === "on" });
            }}
            options={[
              { value: "on", label: "Walls" },
              { value: "off", label: "No walls" },
            ]}
            className="w-46"
          />
          <div className="grid grid-cols-3 gap-3 max-xl:order-last max-xl:basis-full xl:flex">
            <Chip name="Apples" value={score} added={score ? { id: score + view.id * 1000, amount: 1 } : undefined} />
            <Chip name="Best" value={Math.max(bests[key] ?? 0, score)} tone="amber" />
            <Button className="px-3 max-sm:h-full xl:w-34" onClick={press}>
              {over ? <RotateCcw strokeWidth={2} /> : phase === "going" ? <Pause className="fill-current" /> : <Play className="fill-current" />}
              {over ? "Again" : phase === "going" ? "Pause" : phase === "paused" ? "Go on" : "Start"}
            </Button>
          </div>
        </>
      }
      stage={
        <>
          <div ref={board} data-board className="relative mx-auto aspect-[15/17] max-h-[max(20rem,calc(100svh-9rem))] w-full touch-none overflow-hidden rounded-panel bg-[#e6f4e4] shadow-[0_0_0_5px_#a9d3a8] select-none group-data-full/game:aspect-auto group-data-full/game:h-[calc(100svh-7.5rem)] group-data-full/game:max-h-none sm:aspect-[21/13] lg:aspect-[27/13]">
            <canvas ref={canvas} role="img" aria-label={`A snake in a meadow. ${score} ${score === 1 ? "apple" : "apples"} eaten.`} className="absolute inset-0 size-full" />
            {phase === "ready" && (
              <p className="rise-in absolute inset-x-4 bottom-[9%] mx-auto w-fit rounded-control bg-card px-4 py-2.5 text-center font-medium shadow-[0_6px_18px_-4px_rgb(0_43_42/0.28)]">
                <span className="pointer-coarse:hidden">Press an arrow key to start</span>
                <span className="hidden pointer-coarse:inline">Swipe on the board to start</span>
              </p>
            )}
            {phase === "paused" && (
              <Verdict tone="calm" title="Paused">
                <p className="mt-1 text-muted-foreground">Turn or press the space bar to go on.</p>
                <Button className="mt-5 w-full" onClick={() => engine.go()}>
                  <Play className="fill-current" />
                  Go on
                </Button>
              </Verdict>
            )}
            {over && (
              <Verdict tone={record || phase === "full" ? "won" : "lost"} title={phase === "full" ? "The board is full!" : record ? "New best!" : "Ouch!"} delay={view.farewell}>
                <p className="mt-1 text-[2.75rem] leading-13 font-semibold text-brand-text">
                  <CountUp value={score} delay={view.farewell + 100} />
                </p>
                <p className="text-muted-foreground">
                  {score === 1 ? "apple" : "apples"}
                  {!record && before > 0 && `. Your best is ${before}.`}
                </p>
                <Button className="mt-5 w-full" onClick={restart}>
                  Play again
                </Button>
              </Verdict>
            )}
          </div>
          <div className="mx-auto mt-5 hidden w-fit grid-cols-3 gap-2 pointer-coarse:grid">
            {pad.map(({ direction, name, Icon, place }) => (
              <button key={direction} type="button" aria-label={name} onPointerDown={() => steer(direction)} onClick={(event) => !event.detail && steer(direction)} className={`grid h-14 w-18 touch-none place-items-center rounded-control border border-input bg-card text-brand-text shadow-[inset_0_-3px_0_rgb(0_43_42/0.07)] active:bg-brand-soft ${place}`}>
                <Icon className="size-7" />
              </button>
            ))}
          </div>
        </>
      }
      side={
        <>
          <Setting title="Best scores">
            <dl className="-my-3">
              {speeds.map(({ value, label }) => (
                <Row key={value} name={label} value={String(bests[`${value}${walls ? "" : "-open"}`] ?? "–")} />
              ))}
            </dl>
            <p className="mt-4 text-sm text-tertiary">{walls ? "With walls: the edge ends the game." : "Without walls: the snake comes back on the other side."}</p>
          </Setting>
          <div className="border-t pt-5 pointer-coarse:hidden">
            <Setting title="Keys">
              <Keys
                rows={[
                  [["←", "↑", "↓", "→"], "Turn"],
                  [["Space"], "Pause and go on"],
                ]}
              />
            </Setting>
          </div>
        </>
      }
    >
      <Tips />
    </GamePage>
  );
}

/** The paths run on a small board of 8 by 6 squares, from the tail to the head. */
const tips = [
  { title: "Keep to the edge", body: "The middle stays free, and that is where most apples land.", path: "M5.5 5.5H.5V.5H7.5V3.5", head: [7.5, 3.5], apple: [4.5, 2.5] },
  { title: "Go in rows", body: "Up and down in neat lines, a long snake needs the least room.", path: "M.5 5.5V1.5H1.5V5.5H2.5V1.5H3.5V5.5H4.5V2.5", head: [4.5, 2.5], apple: [6.5, 1.5] },
  { title: "Follow your tail", body: "If it gets tight, turn towards the tail. It always moves away.", path: "M3.5 1.5H6.5V4.5H1.5V2.5", head: [1.5, 2.5], apple: [4.5, 3.5] },
] as const;

function Tips() {
  return (
    <section aria-labelledby="tips-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <h2 id="tips-title" className="text-h4 font-semibold">
        How to get a high score
      </h2>
      <ol className="mt-4 grid gap-6 sm:grid-cols-3">
        {tips.map((tip, index) => (
          <li key={tip.title} className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-x-4 sm:block">
            <svg aria-hidden viewBox="0 0 8 6" className="w-full rounded-control bg-[#e6f4e4]">
              {Array.from({ length: 24 }, (_, at) => (
                <rect key={at} x={(at % 4) * 2 + (Math.floor(at / 4) % 2)} y={Math.floor(at / 4)} width="1" height="1" fill="#d9edd7" />
              ))}
              <path d={tip.path} fill="none" stroke="#1b7f79" strokeWidth="0.62" strokeLinecap="round" strokeLinejoin="round" />
              <circle cx={tip.head[0]} cy={tip.head[1]} r="0.42" fill="#005a56" />
              <circle cx={tip.head[0] - 0.16} cy={tip.head[1]} r="0.12" fill="#fff" />
              <circle cx={tip.head[0] + 0.16} cy={tip.head[1]} r="0.12" fill="#fff" />
              <circle cx={tip.apple[0]} cy={tip.apple[1]} r="0.34" fill="#ec4b36" />
            </svg>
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
