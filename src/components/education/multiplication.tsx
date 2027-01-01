"use client";

import { useEffect, useId, useState } from "react";
import { Eye, FileDown, PencilLine, RefreshCw } from "lucide-react";

import { TimesTable, type Gap, type Place } from "@/components/education/times-table";
import { Confetti, type Burst } from "@/components/games/confetti";
import { Chip, Verdict } from "@/components/games/frame";
import { Chips } from "@/components/generators/parts";
import { Segmented, Setting } from "@/components/image/fields";
import { Callout, Panel } from "@/components/money/parts";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { SoundButton } from "@/components/ui/sound-button";
import { layout } from "@/components/units/parts";
import { cellKey, makeGaps, patterns, sizes, trickFor, waysTo, type Gaps, type Pattern } from "@/lib/education/table";
import type { Paper } from "@/lib/education/table-pdf";
import { play } from "@/lib/games/sounds";
import { randomBelow } from "@/lib/random";
import { save } from "@/lib/save-file";
import { cn } from "@/lib/utils";

type Sheet = "answers" | "gaps" | "empty";

interface Round {
  id: number;
  keys: readonly number[];
  typed: Readonly<Record<number, Gap>>;
  wrong: number;
  /** On the clock of the page. */
  begun?: number;
  took?: number;
}

const open: Gap = { value: "", state: "open" };
const clock = (milliseconds: number) => `${Math.floor(milliseconds / 60_000)}:${String(Math.floor(milliseconds / 1000) % 60).padStart(2, "0")}`;

/** All times tables in one chart: to look at, to practice and to print. */
export function MultiplicationChart() {
  const [size, setSize] = useState(12);
  const [at, setAt] = useState<Place>({ a: 7, b: 8 });
  const [held, setHeld] = useState(false);
  const [pattern, setPattern] = useState<Pattern>("none");
  const [gaps, setGaps] = useState<Gaps>("half");
  const [only, setOnly] = useState(0);
  const [round, setRound] = useState<Round>();
  const [now, setNow] = useState(0);
  const [burst, setBurst] = useState<Burst>();
  const [sheet, setSheet] = useState<Sheet>("answers");
  const [paper, setPaper] = useState<Paper>("letter");
  const [color, setColor] = useState<"color" | "gray">("color");

  const right = round ? Object.values(round.typed).filter((gap) => gap.state === "right").length : 0;
  const running = round?.begun !== undefined && round.took === undefined;
  useEffect(() => {
    if (!running) return;
    const timer = setInterval(() => setNow(performance.now()), 250);
    return () => clearInterval(timer);
  }, [running]);

  const fresh = (next: { size?: number; gaps?: Gaps; only?: number } = {}) => {
    const row = next.only ?? only;
    const wide = next.size ?? size;
    setRound({ id: (round?.id ?? 0) + 1, keys: makeGaps(wide, next.gaps ?? gaps, row && row <= wide ? row : undefined, randomBelow), typed: {}, wrong: 0 });
  };

  function changeSize(next: number) {
    setSize(next);
    setAt({ a: Math.min(at.a, next), b: Math.min(at.b, next) });
    if (only > next) setOnly(0);
    if (round) fresh({ size: next, only: only > next ? 0 : only });
  }

  function type({ a, b }: Place, value: string, field: HTMLInputElement) {
    if (!round || round.took !== undefined) return;
    const answer = a * b;
    const key = cellKey(a, b);
    const state = value === String(answer) ? "right" : value.length >= String(answer).length ? "wrong" : "open";
    const time = performance.now();
    const typed = { ...round.typed, [key]: { value, state } satisfies Gap };
    const done = state === "right" && right + 1 === round.keys.length;
    const begun = round.begun ?? time;
    setNow(time);
    setRound({ ...round, typed, begun, wrong: round.wrong + (state === "wrong" ? 1 : 0), took: done ? time - begun : undefined });
    if (state === "wrong") play("answer", { volume: 0.6 });
    if (state !== "right") return;
    if (done) {
      play("win");
      setBurst({ id: round.id, colors: ["#ffc247", "#9b34c4", "#d9a8ee", "#007a74", "#f59ab9"], y: 0.4, count: 150 });
      return;
    }
    play("tap", { volume: 0.6 });
    // On to the next gap, or to one that was left out before.
    const fields = [...(field.closest("table")?.querySelectorAll<HTMLInputElement>("input[data-gap]") ?? [])];
    const place = fields.indexOf(field);
    (fields[place + 1] ?? fields.find((other) => other !== field))?.focus();
  }

  function move(event: React.KeyboardEvent) {
    const step = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[event.key];
    if (!step || round || event.target instanceof HTMLInputElement) return;
    event.preventDefault();
    const inside = (value: number) => Math.min(size, Math.max(1, value));
    setAt({ a: inside(at.a + step[0]), b: inside(at.b + step[1]) });
    setHeld(true);
  }

  async function print() {
    const { chartPdf } = await import("@/lib/education/table-pdf");
    const keys = sheet === "answers" ? undefined : sheet === "empty" ? makeGaps(size, "all", undefined, randomBelow) : (round?.keys ?? makeGaps(size, gaps === "all" ? "half" : gaps, undefined, randomBelow));
    save(chartPdf({ size, paper, pattern, gaps: keys, color: color === "color" ? [0.608, 0.204, 0.769] : undefined }), `${sheet === "answers" ? "multiplication-chart" : "times-tables-practice"}-1-to-${size}.pdf`);
  }

  const { a, b } = at;
  const ways = waysTo(a * b, size).filter(([x, y]) => x <= y && !(x === Math.min(a, b) && y === Math.max(a, b)));
  const note = patterns.find(({ value }) => value === pattern)!.note;

  return (
    <div className={layout.page}>
      <div className={cn(layout.card, "relative overflow-hidden")}>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            label="What to do"
            value={round ? "fill" : "look"}
            onChange={(next) => (next === "fill" ? fresh() : setRound(undefined))}
            options={[
              { value: "look", label: <Named icon={Eye}>Look</Named> },
              { value: "fill", label: <Named icon={PencilLine}>Practice</Named> },
            ]}
            className="w-56 *:h-10 max-sm:w-auto max-sm:min-w-0 max-sm:flex-1"
          />
          {round && (
            <>
              <div className="grid grid-cols-[1.4fr_1fr_1fr] gap-2 max-sm:order-last max-sm:basis-full sm:flex">
                <Chip name="Right" value={`${right}/${round.keys.length}`} tone="amber" />
                <Chip name="Wrong" value={round.wrong} />
                <Chip name="Time" value="" live={clock(round.took ?? (round.begun === undefined ? 0 : Math.max(0, now - round.begun)))} />
              </div>
              <div className="-mr-2 ml-auto flex">
                <SoundButton compact sample={() => play("tap")} />
                <button type="button" aria-label="New gaps" title="New gaps" onClick={() => fresh()} className="grid size-11 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft">
                  <RefreshCw aria-hidden className="size-5" strokeWidth={1.75} />
                </button>
              </div>
            </>
          )}
        </div>
        {!round && (
          <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
            <div className="flex items-center gap-2.5 text-[2rem] max-[23rem]:gap-1.5 max-[23rem]:text-[1.625rem] leading-none font-semibold tracking-[-0.02em] tabular-nums md:text-[2.5rem]">
              <Small label="First number" value={a} most={size} onChange={(next) => (setAt({ a: next, b }), setHeld(true))} />
              <span aria-hidden className="font-medium text-tertiary">×</span>
              <Small label="Second number" value={b} most={size} onChange={(next) => (setAt({ a, b: next }), setHeld(true))} />
              <span aria-hidden className="font-medium text-tertiary">=</span>
              <output aria-live="polite" className="rounded-control bg-amber px-3.5 py-2.5 text-on-amber">
                <span className="sr-only">
                  {a} times {b} is{" "}
                </span>
                {a * b}
              </output>
            </div>
            <p className="min-w-52 flex-1 text-muted-foreground tabular-nums">
              {a} {a === 1 ? "row" : "rows"} of {b}.{ways.length > 0 && <> Also {ways.map(([x, y]) => `${x} × ${y}`).join(", ")}.</>}
              <span className="block text-sm text-tertiary pointer-coarse:hidden">{held ? "Click the same number again to let it go." : "Click a number to hold it."}</span>
            </p>
          </div>
        )}
        {round && <p className="mt-4 text-sm text-muted-foreground">Type the missing answers. A right one takes you to the next gap.</p>}
        <div className="mt-5" onKeyDown={move}>
          <TimesTable
            key={round ? `gaps-${round.id}` : "look"}
            size={size}
            at={round ? undefined : at}
            pattern={pattern}
            onPoint={round || held ? undefined : setAt}
            onHold={
              round
                ? undefined
                : (place) => {
                    setHeld(!(held && place.a === a && place.b === b));
                    setAt(place);
                  }
            }
            gaps={round && new Set(round.keys)}
            gapOf={round && ((key) => round.typed[key] ?? open)}
            onType={type}
          />
        </div>
        {round?.took !== undefined && (
          <Verdict tone="won" title={round.wrong ? "All filled in!" : "All right, no mistakes!"} delay={300}>
            <p className="mt-1 text-[3.25rem] leading-14 font-semibold text-brand-text tabular-nums">{clock(round.took)}</p>
            <p className="mt-1 text-muted-foreground">
              for {round.keys.length} {round.keys.length === 1 ? "answer" : "answers"}
              {round.wrong > 0 && `, with ${round.wrong} wrong ${round.wrong === 1 ? "try" : "tries"}`}
            </p>
            <Button className="mt-5 w-full" onClick={() => fresh()}>
              Practice again
            </Button>
          </Verdict>
        )}
        <Confetti burst={burst} />
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Numbers up to">
          <Segmented label="Numbers up to" value={String(size)} onChange={(next) => changeSize(Number(next))} options={sizes.map((value) => ({ value: String(value), label: value }))} />
        </Setting>
        {round && (
          <Setting title="Practice">
            <Segmented<Gaps>
              label="How many gaps"
              value={gaps}
              onChange={(next) => {
                setGaps(next);
                fresh({ gaps: next });
              }}
              options={[{ value: "few", label: "A few gaps" }, { value: "half", label: "Half" }, { value: "all", label: "All" }]}
            />
            <NativeSelect
              aria-label="Which table"
              value={only}
              onChange={(event) => {
                setOnly(Number(event.target.value));
                fresh({ only: Number(event.target.value) });
              }}
              className="mt-3"
            >
              <option value={0}>All tables</option>
              {Array.from({ length: size }, (_, index) => (
                <option key={index} value={index + 1}>
                  Only the {index + 1} times table
                </option>
              ))}
            </NativeSelect>
          </Setting>
        )}
        <Setting title="Show a pattern">
          <NativeSelect aria-label="Pattern" value={pattern} onChange={(event) => setPattern(event.target.value as Pattern)}>
            {patterns.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
          {note && <Callout title="What you see">{note}</Callout>}
        </Setting>
        <Setting title="Print it">
          <div className="grid gap-2">
            <Segmented<Sheet> label="What is on the page" value={sheet} onChange={setSheet} options={[{ value: "answers", label: "Answers" }, { value: "gaps", label: "Gaps" }, { value: "empty", label: "Empty" }]} />
            <Segmented<Paper> label="Paper" value={paper} onChange={setPaper} options={[{ value: "letter", label: "Letter" }, { value: "a4", label: "A4" }]} />
            <Segmented label="Color" value={color} onChange={setColor} options={[{ value: "color", label: "Color" }, { value: "gray", label: "Gray" }]} />
          </div>
          <Button variant="amber" className="mt-3 w-full" onClick={print}>
            <FileDown strokeWidth={1.75} />
            Save the PDF
          </Button>
        </Setting>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Panel id="one" title={`The ${a} times table`} hint={trickFor(a)}>
          <div className="mt-4 flex">
            <Chips label="Which table" value={String(a)} onChange={(next) => (setAt({ a: Number(next), b }), setHeld(true))} options={Array.from({ length: size }, (_, index) => ({ value: String(index + 1), label: String(index + 1) }))} className={cn("grid max-md:ml-0 max-md:w-full max-md:flex-none max-md:overflow-visible max-md:pl-0 sm:flex sm:flex-wrap", size === 12 ? "grid-cols-6" : "grid-cols-5", "[&_button]:justify-center [&_button]:px-0 sm:[&_button]:w-11")} />
          </div>
          <ul className="mt-4 columns-2 gap-x-6 tabular-nums sm:columns-3 md:gap-x-8 lg:columns-4">
            {Array.from({ length: size }, (_, index) => index + 1).map((n) => (
              <li key={n} className="flex h-10 break-inside-avoid items-center justify-between border-b px-1">
                <span className="text-muted-foreground">
                  {a} × {n}
                </span>
                <span className="font-semibold">{a * n}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

const Named = ({ icon: Icon, children }: { icon: typeof Eye; children: string }) => (
  <span className="flex items-center gap-2">
    <Icon aria-hidden className="max-[23rem]:hidden" strokeWidth={1.75} />
    {children}
  </span>
);

/** One of the two numbers that are multiplied. */
function Small({ label, value, most, onChange }: { label: string; value: number; most: number; onChange: (value: number) => void }) {
  const id = useId();
  const [text, setText] = useState<string>();
  return (
    <input
      id={id}
      aria-label={label}
      inputMode="numeric"
      autoComplete="off"
      maxLength={2}
      value={text ?? value}
      onFocus={(event) => event.target.select()}
      onChange={(event) => {
        const next = event.target.value.replace(/\D/g, "");
        setText(next);
        if (Number(next) >= 1 && Number(next) <= most) onChange(Number(next));
      }}
      onBlur={() => setText(undefined)}
      className="w-[2.1em] rounded-control border border-input bg-background py-2.5 text-center transition-colors duration-120 hover:border-brand-line focus:border-brand-line"
    />
  );
}
