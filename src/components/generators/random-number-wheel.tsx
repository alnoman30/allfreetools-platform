"use client";

import { useMemo, useRef, useState } from "react";

import type { Burst } from "@/components/games/confetti";
import { useGameKeys } from "@/components/games/controls";
import { GamePage } from "@/components/games/frame";
import { Panel } from "@/components/generators/parts";
import { answerText, Counts, Wheel, type Slice, type Spin } from "@/components/generators/wheel";
import { NumberField, Segmented, Setting, ToggleRow } from "@/components/image/fields";
import { ResetButton } from "@/components/time/parts";
import { CopyButton } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { play } from "@/lib/games/sounds";
import { MOST_NUMBERS, numbersOf } from "@/lib/generators/wheel";
import { randomBelow } from "@/lib/random";
import { cn } from "@/lib/utils";

const ready = ["10", "20", "50", "100", "500"] as const;
const paints = [
  { fill: "#4a52e0", ink: "#ffffff" },
  { fill: "#dfe1fb", ink: "#2c328f" },
  { fill: "#9da2f1", ink: "#16181d" },
];
const winner = { fill: "#ffc247", ink: "#16181d" };

/** Spins for one number out of a range. Numbers that were drawn can be left out, as in a raffle. */
export function RandomNumberWheel() {
  const [from, setFrom] = useState(1);
  const [to, setTo] = useState(20);
  const [step, setStep] = useState(1);
  const [once, setOnce] = useState(false);
  const [quick, setQuick] = useState(false);
  const [drawn, setDrawn] = useState<readonly number[]>([]);
  /** Numbers that are no longer on the wheel. */
  const [gone, setGone] = useState<readonly number[]>([]);
  /** The last number. It stays on the wheel until the next spin, so people can see it. */
  const [last, setLast] = useState<number>();
  const [spin, setSpin] = useState<Spin>();
  const [burst, setBurst] = useState<Burst>();
  const board = useRef<HTMLDivElement>(null);
  /** The words that change while the wheel turns. They are written past React. */
  const live = useRef<HTMLSpanElement>(null);

  const all = useMemo(() => numbersOf(from, to, step), [from, to, step]);
  const shown = useMemo(() => (all ?? []).filter((number) => number === last || !gone.includes(number)), [all, gone, last]);
  const won = last === undefined ? -1 : shown.indexOf(last);
  const slices = useMemo(
    () =>
      shown.map((number, at): Slice => {
        // With an odd number of slices, the last one is next to a slice of the same color.
        const paint = at === won ? winner : paints[at === shown.length - 1 && at % 2 === 0 && at > 0 ? 2 : at % 2];
        return { label: String(number), ...paint };
      }),
    [shown, won],
  );
  const left = (all?.length ?? 0) - gone.length;
  const empty = all !== undefined && left === 0;

  function start(direction: 1 | -1 = 1) {
    if (spin || !all) return;
    if (empty) return reset();
    // Now the last number leaves the wheel, if it has to.
    const next = all.filter((number) => !gone.includes(number));
    setLast(undefined);
    setSpin({ id: drawn.length + 1, at: randomBelow(next.length), direction });
  }
  function end() {
    if (!spin) return;
    const number = shown[spin.at];
    setLast(number);
    setDrawn([...drawn, number]);
    if (once) setGone([...gone, number]);
    setSpin(undefined);
    play("win", { volume: 0.7 });
    setBurst({ id: drawn.length + 1, colors: ["#4a52e0", "#b7bbf6", "#ffc247", "#2a9d68"], y: 0.75, count: 70 });
  }
  function reset() {
    setGone([]);
    setLast(undefined);
    setSpin(undefined);
  }
  const change = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    reset();
  };

  useGameKeys(board, (key, event) => {
    if (key !== " ") return false;
    if (!event.repeat) start();
  });

  const range = from === 1 && step === 1 ? ready.find((value) => Number(value) === to) : undefined;
  const counts = [
    { name: "Still in", value: left },
    { name: "Drawn", value: drawn.length },
  ];

  return (
    <GamePage
      burst={burst}
      sample={() => play("win", { volume: 0.7 })}
      options={
        <>
          <div className="flex items-center gap-2.5 max-sm:w-0 max-sm:flex-1">
            <span aria-hidden className="text-sm font-medium max-sm:hidden">
              From
            </span>
            <NumberField label="From" hideLabel min={0} max={999_999} value={from} onChange={change(setFrom)} className="w-24 max-sm:min-w-0 max-sm:flex-1" />
            <span aria-hidden className="text-sm font-medium">
              to
            </span>
            <NumberField label="To" hideLabel min={0} max={999_999} value={to} onChange={change(setTo)} className="w-24 max-sm:min-w-0 max-sm:flex-1" />
          </div>
          <Segmented
            label="Ready ranges"
            value={range}
            onChange={(value) => {
              setFrom(1);
              setStep(1);
              change(setTo)(Number(value));
            }}
            options={ready.map((value) => ({ value, label: `1–${value}` }))}
            className="max-sm:order-last max-sm:basis-full sm:w-90"
          />
        </>
      }
      stage={
        all ? (
          <>
            <Wheel
              board={board}
              onPass={(label) => {
                if (live.current) live.current.textContent = label;
              }}
              slices={slices}
              spin={spin}
              won={won < 0 ? undefined : won}
              quick={quick}
              onSpin={start}
              onEnd={end}
              middle={
                <>
                  <p className={cn(answerText, "tabular-nums", String(Math.max(from, to)).length > 4 ? "text-[calc(var(--r)*0.15)]" : "text-[calc(var(--r)*0.21)]", !spin && last === undefined && "text-[calc(var(--r)*0.1)] text-brand-text")}>
                    {spin ? (
                      <span ref={live} aria-hidden className="text-tertiary" />
                    ) : last !== undefined ? (
                      <span key={drawn.length} className="pop-in inline-block">
                        {last}
                      </span>
                    ) : (
                      `${Math.min(from, to)} to ${Math.max(from, to)}`
                    )}
                  </p>
                  <Button variant="amber" aria-disabled={Boolean(spin)} onClick={() => start()} className="min-w-28 sm:min-w-36">
                    {empty ? "Put all back" : last === undefined ? "Spin" : "Spin again"}
                  </Button>
                </>
              }
            >
              <Counts inside rows={counts} />
            </Wheel>
            <Counts rows={counts} />
            <p aria-live="polite" className="sr-only">
              {last !== undefined && !spin && `The number is ${last}`}
            </p>
          </>
        ) : (
          <div ref={board} data-board className="grid h-72 place-items-center rounded-panel bg-brand-tint p-6 text-center">
            <p role="alert" className="max-w-md text-balance">
              <span className="block text-h3 font-semibold">That is too much for one wheel</span>
              <span className="mt-1 block text-muted-foreground">It holds up to {MOST_NUMBERS.toLocaleString("en-US")} numbers. Take a smaller range, or count in larger steps.</span>
            </p>
          </div>
        )
      }
      side={
        <>
          <Setting title="Numbers">
            <div className="grid gap-4">
              <NumberField label="Count in steps of" min={1} max={100_000} value={step} onChange={change(setStep)} />
              <ToggleRow
                label="Each number only once"
                note="A number that was drawn leaves the wheel. Good for a raffle or for bingo."
                checked={once}
                onChange={(on) => {
                  setOnce(on);
                  setGone(on && last !== undefined ? [last] : []);
                }}
              />
            </div>
          </Setting>
          <Setting title="Speed">
            <ToggleRow label="Quick spin" note="Two seconds instead of five." checked={quick} onChange={setQuick} />
          </Setting>
        </>
      }
    >
      <Panel
        title="Numbers you drew"
        actions={
          drawn.length > 0 && (
            <>
              <CopyButton text={drawn.join(", ")} label="Copy the numbers" />
              <ResetButton
                onClick={() => {
                  setDrawn([]);
                  reset();
                }}
              >
                Clear
              </ResetButton>
            </>
          )
        }
      >
        {drawn.length === 0 ? (
          <p className="mt-1 text-muted-foreground">They line up here in the order they came, so you can draw a first, a second and a third prize.</p>
        ) : (
          <ol className="mt-3 flex flex-wrap gap-2">
            {drawn.map((number, at) => (
              <li key={at} className="flex h-11 items-center gap-2.5 rounded-control bg-brand-tint px-3.5">
                <span className="text-sm text-muted-foreground tabular-nums">{at + 1}.</span>
                <span className="text-h4 font-semibold tabular-nums">{number}</span>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </GamePage>
  );
}
