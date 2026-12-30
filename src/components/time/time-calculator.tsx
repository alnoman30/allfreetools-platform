"use client";

import { useState } from "react";
import { Plus, X } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { Answer, clockStyles, ResetButton, TimeField } from "@/components/time/parts";
import { ColumnConverter } from "@/components/units/column-converter";
import { layout, Row, Sum } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { DAY, readDuration, readTime, typedTime, writeColons, writeDuration, writeTime, type ClockStyle, type TypedTime } from "@/lib/time/clock";
import { readNumber } from "@/lib/units/number";
import { cn } from "@/lib/utils";

const units = [
  { key: "hours", name: "Hours", short: "h", seconds: 3600 },
  { key: "minutes", name: "Minutes", short: "min", seconds: 60 },
  { key: "seconds", name: "Seconds", short: "s", seconds: 1 },
] as const;
type Unit = (typeof units)[number]["key"];

interface Line extends Record<Unit, string> {
  id: number;
  sign: "+" | "-";
}

const empty = (id: number, sign: Line["sign"] = "+"): Line => ({ id, sign, hours: "", minutes: "", seconds: "" });
const MAX_LINES = 50;
const plain = new Intl.NumberFormat("en-US", { maximumFractionDigits: 4 });

/** The seconds of a line, or nothing while it is empty. */
function read(line: Line): { seconds?: number; problem?: boolean } {
  if (units.every(({ key }) => !line[key].trim())) return {};
  let total = 0;
  for (const { key, seconds } of units) {
    if (!line[key].trim()) continue;
    const amount = readNumber(line[key]);
    if (amount === undefined || amount < 0) return { problem: true };
    total += amount * seconds;
  }
  return { seconds: Math.round(total * 100) / 100 };
}

const signs = [
  { value: "+", label: "+", name: "Add" },
  { value: "-", label: "−", name: "Subtract" },
] as const;

/** Adds and subtracts lengths of time, on their own or from a time of day. */
export function TimeCalculator({ aside }: { aside: React.ReactNode }) {
  const [mode, setMode] = useState<"sum" | "clock">("sum");
  const [style, setStyle] = useState<ClockStyle>("12");
  const [start, setStart] = useState<TypedTime>({ text: "", half: "am" });
  const [lines, setLines] = useState<readonly Line[]>([empty(1), empty(2)]);
  const [lastId, setLastId] = useState(2);

  const change = (id: number, next: Partial<Line>) => setLines(lines.map((line) => (line.id === id ? { ...line, ...next } : line)));
  const add = () => {
    setLines([...lines, empty(lastId + 1)]);
    setLastId(lastId + 1);
  };

  const all = lines.map((line) => ({ ...read(line), sign: line.sign, id: line.id }));
  const used = all.filter((line) => line.seconds !== undefined);
  const total = used.reduce((sum, line) => sum + (line.sign === "+" ? 1 : -1) * line.seconds!, 0);
  const wrong = all.some((line) => line.problem);
  const from = readTime(start, style)?.minutes;

  let title = "Total";
  let answer: string | undefined;
  let note = "Fill in a line to see it.";
  if (mode === "sum" && used.length) {
    answer = writeDuration(total);
    note = `${writeColons(total)}, or ${plain.format(Math.round((total / 3600) * 100) / 100)} hours`;
  }
  if (mode === "clock") {
    title = total < 0 ? "Time before" : "Time after";
    note = "Type a time and what to add to it.";
    if (from !== undefined) {
      const at = from * 60 + total;
      const days = Math.floor(at / 86_400);
      const inDay = at - days * 86_400;
      answer = `${writeTime(Math.floor(inDay / 60), style)}`;
      note = [inDay % 60 && `and ${Math.round(inDay % 60)} seconds`, days === 0 ? "On the same day" : days === 1 ? "On the next day" : days === -1 ? "On the day before" : `${Math.abs(days)} days ${days > 0 ? "later" : "earlier"}`].filter(Boolean).join(". ");
    }
  }

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <Segmented
          label="What to work out"
          value={mode}
          onChange={setMode}
          options={[
            { value: "sum", label: "Add and subtract" },
            { value: "clock", label: "From a time of day" },
          ]}
          className="mb-5"
        />
        {mode === "clock" && (
          <div className="mb-5 sm:w-1/2 sm:pr-2">
            <TimeField large label="Start at" value={start} style={style} onChange={setStart} />
          </div>
        )}
        <ul className="grid gap-3">
          {lines.map((line, index) => {
            const bad = all[index].problem;
            return (
              <li key={line.id}>
                <div role="group" aria-label={`Line ${index + 1}`} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 sm:gap-3">
                  <Segmented label={`Line ${index + 1}: add or subtract`} value={line.sign} onChange={(sign) => change(line.id, { sign })} options={signs} className="w-20 *:h-10 *:px-0 *:text-lg max-sm:w-10 max-sm:grid-flow-row max-sm:gap-0.5 max-sm:p-0.5 max-sm:*:h-5.5" />
                  <div
                    className="grid grid-cols-3 gap-2 sm:gap-3"
                    onPaste={(event) => {
                      // "1:20:30" fills the whole line.
                      const seconds = readDuration(event.clipboardData.getData("text"));
                      if (seconds === undefined) return;
                      event.preventDefault();
                      const size = Math.abs(Math.round(seconds));
                      change(line.id, { sign: seconds < 0 ? "-" : line.sign, hours: String(Math.floor(size / 3600)), minutes: String(Math.floor(size / 60) % 60), seconds: String(size % 60) });
                    }}
                  >
                    {units.map(({ key, name, short }) => (
                      <div
                        key={key}
                        className={cn(
                          "flex h-12 items-center rounded-control border bg-background pr-2.5 transition-colors duration-120 field hover:border-brand-line sm:pr-4",
                          bad && line[key].trim() && (readNumber(line[key]) ?? -1) < 0 ? "border-error" : "border-input",
                        )}
                      >
                        <input
                          aria-label={`Line ${index + 1}: ${name.toLowerCase()}`}
                          inputMode="decimal"
                          autoComplete="off"
                          placeholder="0"
                          value={line[key]}
                          onFocus={(event) => event.target.select()}
                          onChange={(event) => change(line.id, { [key]: event.target.value })}
                          className="h-full w-full min-w-0 bg-transparent pl-3 text-h4 font-semibold tabular-nums placeholder:font-normal placeholder:text-tertiary/50 focus-visible:outline-none sm:pl-4"
                        />
                        <span aria-hidden className="text-sm text-tertiary">
                          {short}
                        </span>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    aria-label={`Remove line ${index + 1}`}
                    title="Remove"
                    disabled={lines.length === 1}
                    onClick={() => setLines(lines.filter((other) => other.id !== line.id))}
                    className="-mx-1.5 grid size-10 place-items-center rounded-control text-muted-foreground transition-colors duration-120 hover:text-foreground disabled:invisible"
                  >
                    <X aria-hidden className="size-5" strokeWidth={1.75} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
        <div className="mt-3 flex items-center justify-between gap-3">
          <Button variant="outline" size="sm" onClick={add} disabled={lines.length >= MAX_LINES}>
            <Plus />
            Add a line
          </Button>
          <ResetButton
            disabled={!start.text && lines.length === 2 && all.every((line) => line.seconds === undefined && !line.problem && line.sign === "+")}
            onClick={() => {
              setLines([empty(lastId + 1), empty(lastId + 2)]);
              setLastId(lastId + 2);
              setStart({ text: "", half: "am" });
            }}
          />
        </div>
        <Answer className="mt-5" title={title} problem={wrong ? "One of the numbers cannot be read." : undefined} copyText={answer} note={note}>
          {answer ?? "–"}
        </Answer>
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="How it is worked out">
            <Sum>
              {!used.length || wrong ? (
                <p className="font-normal text-muted-foreground">Fill in a line to see the sum.</p>
              ) : (
                <>
                  {mode === "clock" && from !== undefined && <p>{writeTime(from, style)}</p>}
                  {used.map((line, index) => (
                    <p key={line.id}>
                      <span className="inline-block w-5 font-normal text-muted-foreground">{line.sign === "-" ? "−" : index || (mode === "clock" && from !== undefined) ? "+" : ""}</span>
                      {writeDuration(line.seconds!)}
                    </p>
                  ))}
                  <p className="mt-2 border-t pt-2">
                    <span className="inline-block w-5 font-normal text-muted-foreground">=</span>
                    {answer ?? writeDuration(total)}
                  </p>
                </>
              )}
            </Sum>
            <p className="mt-3 rounded-control bg-amber/15 px-3.5 py-3 text-sm leading-5.5 text-muted-foreground">60 seconds make a minute and 60 minutes an hour, so the rest moves up to the next unit.</p>
          </Setting>
          <Setting title={mode === "clock" ? "The time in between" : "In other units"}>
            <dl className="-my-3">
              <Row name="Hours" value={used.length && !wrong ? plain.format(total / 3600) : "–"} />
              <Row name="Minutes" value={used.length && !wrong ? plain.format(total / 60) : "–"} />
              <Row name="Seconds" value={used.length && !wrong ? plain.format(total) : "–"} />
              <Row name="Days" value={used.length && !wrong ? plain.format(total / (DAY * 60)) : "–"} />
            </dl>
          </Setting>
          {mode === "clock" && (
            <Setting title="Clock">
              <Segmented<ClockStyle>
                label="Clock"
                value={style}
                onChange={(next) => {
                  if (from !== undefined) setStart(typedTime(from, next));
                  setStyle(next);
                }}
                options={clockStyles}
              />
            </Setting>
          )}
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <ColumnConverter
        title="Add up a list"
        idle="The answers are in decimal hours."
        from="Times"
        to="Hours"
        hint="One length of time on each line. 1:20 is an hour and 20 minutes, 0:03:45 has seconds."
        placeholder={"1:20\n0:03:45\n90 min\n2h 15m"}
        thing="a length of time"
        read={(line) => {
          const seconds = readDuration(line);
          return seconds === undefined ? { wrong: Boolean(line.trim()) } : { text: plain.format(Math.round((seconds / 3600) * 10_000) / 10_000) };
        }}
        sumUp={(rows) => {
          const sum = rows.reduce((seconds, line) => seconds + (readDuration(line) ?? 0), 0);
          return `${rows.length.toLocaleString("en-US")} ${rows.length === 1 ? "time" : "times"}, ${writeDuration(sum)} together.`;
        }}
      />
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}
