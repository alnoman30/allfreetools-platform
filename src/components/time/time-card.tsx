"use client";

import { useMemo, useState } from "react";
import { Check, Copy, CopyPlus, Download, Printer } from "lucide-react";

import { ChoiceList, Segmented, Setting } from "@/components/image/fields";
import { Answer, Chart, clockStyles, ResetButton, TimeField } from "@/components/time/parts";
import { layout } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { csv, save as saveFile } from "@/lib/save-file";
import { WEEKDAYS } from "@/lib/time/calendar";
import { decimalHours, readTime, typedTime, writeDuration, writeTime, type ClockStyle, type TypedTime } from "@/lib/time/clock";
import { printCard } from "@/lib/time/print-card";
import { pay, splitWeek, workDay, type CardDay, type Overtime, type Rounding } from "@/lib/time/time-card";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

interface Card {
  /** From Sunday to Saturday, however the week is shown. */
  days: readonly CardDay[];
  style: ClockStyle;
  weekStart: "0" | "1";
  overtime: Overtime;
  factor: "1.5" | "2";
  rounding: "0" | "5" | "6" | "15";
  rate: string;
  name: string;
  week: string;
}

const emptyDay: CardDay = { start: { text: "", half: "am" }, end: { text: "", half: "pm" }, pause: "" };
const blank: Card = { days: WEEKDAYS.map(() => emptyDay), style: "12", weekStart: "1", overtime: "week", factor: "1.5", rounding: "0", rate: "", name: "", week: "" };

/** Reads what the browser kept. What does not fit falls back to a blank card. */
function readCard(text: string | null): Card {
  try {
    const kept = JSON.parse(text ?? "") as Partial<Card>;
    const time = (value?: TypedTime): value is TypedTime => typeof value?.text === "string" && (value.half === "am" || value.half === "pm");
    const days = kept.days;
    if (!Array.isArray(days) || days.length !== 7 || !days.every((day: CardDay) => time(day?.start) && time(day.end) && typeof day.pause === "string")) return blank;
    const pick = <K extends keyof Card>(key: K, allowed: readonly Card[K][]) => (allowed.includes(kept[key] as Card[K]) ? (kept[key] as Card[K]) : blank[key]);
    const word = (value: unknown) => (typeof value === "string" ? value : "");
    return {
      days,
      style: pick("style", ["12", "24"]),
      weekStart: pick("weekStart", ["0", "1"]),
      overtime: pick("overtime", ["none", "week", "day"]),
      factor: pick("factor", ["1.5", "2"]),
      rounding: pick("rounding", ["0", "5", "6", "15"]),
      rate: word(kept.rate),
      name: word(kept.name),
      week: word(kept.week),
    };
  } catch {
    return blank;
  }
}

const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const box = "h-12 rounded-control border border-input bg-background transition-colors duration-120 field hover:border-brand-line";
const columns = "md:grid-cols-[4.25rem_minmax(0,1fr)_minmax(0,1fr)_5.5rem_5.25rem] lg:max-xl:grid-cols-[2.75rem_minmax(0,1fr)_minmax(0,1fr)_4.75rem_5rem]";

/** A week of clock-in and clock-out times, with breaks, overtime and pay. */
export function TimeCard({ aside }: { aside: React.ReactNode }) {
  const [saved, save] = useSaved("allfreetools.time-card");
  const card = useMemo(() => readCard(saved), [saved]);
  const [copied, setCopied] = useState<string>();
  const { days, style, rate } = card;
  const set = (change: Partial<Card>) => save(JSON.stringify({ ...card, ...change }));
  const setDay = (at: number, change: Partial<CardDay>) => set({ days: days.map((day, index) => (index === at ? { ...day, ...change } : day)) });

  const order = WEEKDAYS.map((_, index) => (index + Number(card.weekStart)) % 7);
  const results = days.map((day) => workDay(day, style, Number(card.rounding) as Rounding));
  const week = splitWeek(results, card.overtime);
  const worked = results.filter((day) => day.minutes !== undefined).length;
  const hourly = /^\d{1,6}(?:[.,]\d{1,2})?$/.test(rate.trim()) ? Number(rate.trim().replace(",", ".")) : undefined;
  const earned = hourly && worked ? pay(week, hourly, Number(card.factor)) : undefined;
  const monday = days[1];
  const weekdaysDiffer = days.slice(2, 6).some((day) => JSON.stringify(day) !== JSON.stringify(monday));

  const heads = ["Day", "Start", "End", "Break (min)", "Hours"];
  const clock = (value: TypedTime) => {
    const read = readTime(value, style);
    return read ? writeTime(read.minutes, style) : "";
  };
  const rows = order.map((at) => [WEEKDAYS[at], clock(days[at].start), clock(days[at].end), results[at].minutes === undefined ? "" : days[at].pause || "0", results[at].minutes === undefined ? "" : decimalHours(results[at].minutes)]);
  const sums: [string, string][] = [
    ["Total hours", decimalHours(week.total)],
    ...(card.overtime === "none" ? [] : ([["Regular hours", decimalHours(week.regular)], ["Overtime hours", decimalHours(week.overtime)]] as [string, string][])),
    ...(earned === undefined ? [] : ([["Hourly rate", money.format(hourly!)], ["Pay before taxes", money.format(earned)]] as [string, string][])),
  ];
  const table = [heads, ...rows, [], ...sums.map(([name, value]) => [name, "", "", "", value])];
  const text = table.map((row) => row.join("\t")).join("\n");

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div role="table" aria-label="Time card">
          <div role="rowgroup" className="max-md:sr-only">
            <div role="row" className={cn("grid gap-3 pb-2 text-sm font-medium text-muted-foreground", columns)}>
              <span role="columnheader">Day</span>
              <span role="columnheader">Start</span>
              <span role="columnheader">End</span>
              <span role="columnheader">Break</span>
              <span role="columnheader" className="text-right">
                Hours
              </span>
            </div>
          </div>
          <div role="rowgroup" className="max-md:-mt-1">
            {order.map((at) => {
              const name = WEEKDAYS[at];
              const day = days[at];
              const { minutes, problem, open } = results[at];
              const note = problem && `day-${at}-problem`;
              return (
                <div key={name} role="row" className="border-t py-4 first:border-t-0 max-md:first:pt-0 md:py-2.5 md:first:border-t">
                  <div className={cn("grid grid-cols-2 items-center gap-3", columns)}>
                    <span role="rowheader" className="font-semibold max-md:order-1">
                      <span className="md:hidden">{name}</span>
                      <span aria-hidden className="max-md:hidden">
                        {name.slice(0, 3)}
                      </span>
                      <span className="sr-only max-md:hidden">{name}</span>
                    </span>
                    <div role="cell" className="max-md:order-3">
                      <span aria-hidden className="mb-1.5 block text-sm text-muted-foreground md:hidden">
                        Start
                      </span>
                      <TimeField hideLabel label={`${name}, start`} value={day.start} style={style} describedBy={note} onChange={(start) => setDay(at, { start })} />
                    </div>
                    <div role="cell" className="max-md:order-4">
                      <span aria-hidden className="mb-1.5 block text-sm text-muted-foreground md:hidden">
                        End
                      </span>
                      <TimeField hideLabel label={`${name}, end`} value={day.end} style={style} describedBy={note} onChange={(end) => setDay(at, { end })} />
                    </div>
                    <div role="cell" className="max-md:order-5 max-md:col-span-2">
                      <label className={cn("flex items-center", box)}>
                        <span className="pl-3 text-sm text-muted-foreground md:sr-only">
                          Break<span className="sr-only">, {name}, minutes</span>
                        </span>
                        <input
                          inputMode="numeric"
                          autoComplete="off"
                          maxLength={3}
                          placeholder="0"
                          value={day.pause}
                          onFocus={(event) => event.target.select()}
                          onChange={(event) => setDay(at, { pause: event.target.value.replace(/\D/g, "") })}
                          className="h-full w-full min-w-0 bg-transparent pl-3 font-medium tabular-nums placeholder:font-normal placeholder:text-tertiary/50 focus-visible:outline-none max-md:text-right"
                        />
                        <span aria-hidden className="pr-3 pl-1.5 text-sm text-tertiary">
                          min
                        </span>
                      </label>
                    </div>
                    <span role="cell" aria-live="polite" className={cn("text-right font-semibold whitespace-nowrap tabular-nums max-md:order-2", minutes === undefined && "font-normal text-tertiary")}>
                      {minutes === undefined ? "–" : writeDuration(minutes * 60)}
                    </span>
                  </div>
                  {problem && (
                    <p id={note} className={cn("mt-1.5 text-sm md:pl-20 lg:max-xl:pl-14", open ? "text-muted-foreground" : "text-error")}>
                      {problem}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        <div className="mt-1 flex flex-wrap items-center justify-between gap-3 border-t pt-4">
          <Button size="sm" variant="outline" disabled={!monday.start.text || !monday.end.text || !weekdaysDiffer} onClick={() => set({ days: days.map((day, index) => (index >= 2 && index <= 5 ? monday : day)) })}>
            <CopyPlus strokeWidth={1.75} />
            Copy Monday to Friday
          </Button>
          <ResetButton disabled={days.every((day) => JSON.stringify(day) === JSON.stringify(emptyDay))} onClick={() => set({ days: blank.days })}>
            Clear
          </ResetButton>
        </div>

        <Answer className="mt-4" title="This week" copyText={worked ? decimalHours(week.total) : undefined} note={worked ? `${decimalHours(week.total)} in decimal hours, over ${worked} ${worked === 1 ? "day" : "days"}` : "Fill in a start and an end."}>
          {worked ? writeDuration(week.total * 60) : "–"}
        </Answer>
        <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {[
            { name: "Regular", value: worked ? decimalHours(week.regular) : "–", note: "hours" },
            { name: "Overtime", value: worked ? decimalHours(week.overtime) : "–", note: card.overtime === "none" ? "not counted" : "hours" },
            { name: "Pay before taxes", value: earned === undefined ? "–" : money.format(earned), note: hourly ? `at ${money.format(hourly)} an hour` : "needs an hourly rate" },
          ].map((item, index) => (
            <div key={item.name} className={cn("rounded-control border border-border px-4 py-3", index === 2 && "max-sm:col-span-2")}>
              <dt className="text-sm text-muted-foreground">{item.name}</dt>
              <dd>
                <span className="block text-h3 font-semibold tabular-nums">{item.value}</span>
                <span className="block text-sm text-tertiary">{item.note}</span>
              </dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="Pay">
            <label className={cn("flex items-center", box)}>
              <span className="sr-only">Hourly rate in dollars</span>
              <span aria-hidden className="pl-3.5 text-muted-foreground">
                $
              </span>
              <input inputMode="decimal" autoComplete="off" maxLength={9} placeholder="0.00" value={rate} aria-invalid={Boolean(rate.trim()) && hourly === undefined} onFocus={(event) => event.target.select()} onChange={(event) => set({ rate: event.target.value })} className="h-full w-full min-w-0 bg-transparent pl-2 font-medium tabular-nums placeholder:font-normal placeholder:text-tertiary/60 focus-visible:outline-none" />
              <span aria-hidden className="pr-3.5 text-sm whitespace-nowrap text-tertiary">
                an hour
              </span>
            </label>
            {rate.trim() && hourly === undefined && <p className="mt-1.5 text-sm text-error">Type an amount, such as 21.50.</p>}
          </Setting>
          <Setting title="Overtime">
            <ChoiceList<Overtime>
              label="Overtime"
              value={card.overtime}
              onChange={(overtime) => set({ overtime })}
              choices={[
                { value: "week", label: "Over 40 hours a week", detail: card.overtime === "week" && <Factor value={card.factor} onChange={(factor) => set({ factor })} /> },
                { value: "day", label: "Also over 8 hours a day", detail: card.overtime === "day" && <Factor value={card.factor} onChange={(factor) => set({ factor })} /> },
                { value: "none", label: "No overtime" },
              ]}
            />
          </Setting>
          <Setting title="Round each start and end" hint="In minutes. 6 minutes are a tenth of an hour.">
            <Segmented
              label="Round each start and end"
              value={card.rounding}
              onChange={(rounding) => set({ rounding })}
              options={[
                { value: "0", label: "Off" },
                { value: "5", label: "5", name: "To 5 minutes" },
                { value: "6", label: "6", name: "To 6 minutes" },
                { value: "15", label: "15", name: "To 15 minutes" },
              ]}
            />
          </Setting>
          <Setting title="Clock and week">
            <div className="grid gap-2">
              <Segmented<ClockStyle>
                label="Clock"
                value={style}
                onChange={(next) => {
                  // The times stay the same, only the way they are written changes.
                  const change = (time: TypedTime) => {
                    const read = readTime(time, style);
                    return read ? typedTime(read.minutes, next) : time;
                  };
                  set({ style: next, days: days.map((day) => ({ ...day, start: change(day.start), end: change(day.end) })) });
                }}
                options={clockStyles}
              />
              <Segmented
                label="First day of the week"
                value={card.weekStart}
                onChange={(weekStart) => set({ weekStart })}
                options={[
                  { value: "1", label: "From Monday" },
                  { value: "0", label: "From Sunday" },
                ]}
              />
            </div>
          </Setting>
          <Setting title="Save or print">
            <div className="grid gap-3">
              {(
                [
                  ["name", "Name, for the printed card"],
                  ["week", "Week of"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block text-sm text-muted-foreground">
                  {label}
                  <input value={card[key]} maxLength={60} autoComplete="off" onChange={(event) => set({ [key]: event.target.value })} className="mt-1.5 h-11 w-full rounded-control border border-input bg-background px-3 text-base text-foreground transition-colors duration-120 hover:border-brand-line" />
                </label>
              ))}
              <Button disabled={!worked} onClick={() => printCard({ title: "Time card", facts: [["Name", card.name.trim()], ["Week of", card.week.trim()]], heads, rows, sums, sign: ["Employee, date", "Supervisor, date"] })}>
                <Printer strokeWidth={1.75} />
                Print or save as PDF
              </Button>
              <div className="grid grid-cols-2 gap-3">
                <Button variant="outline" disabled={!worked} onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(text), () => undefined)}>
                  {copied === text && worked ? <Check className="text-success" /> : <Copy strokeWidth={1.75} />}
                  {copied === text && worked ? "Copied" : "Copy"}
                </Button>
                <Button variant="outline" disabled={!worked} onClick={() => saveFile(csv(table), "time-card.csv")}>
                  <Download strokeWidth={1.75} />
                  CSV
                </Button>
              </div>
            </div>
            <p className="mt-3 text-sm text-tertiary">The card stays in this browser until you clear it.</p>
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <Chart
        id="minutes"
        title="Minutes in decimal hours"
        hint="Payroll adds up decimal hours. 7 hours and 45 minutes is 7.75."
        heads={["Minutes", "Decimal hours"]}
        rows={Array.from({ length: 60 }, (_, index) => [`${index + 1} min`, ((index + 1) / 60).toFixed(2)] as const)}
      />
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

function Factor({ value, onChange }: { value: Card["factor"]; onChange: (value: Card["factor"]) => void }) {
  return (
    <Segmented
      label="Overtime pay"
      value={value}
      onChange={onChange}
      options={[
        { value: "1.5", label: "1.5 × pay", name: "One and a half times the pay" },
        { value: "2", label: "2 × pay", name: "Double pay" },
      ]}
    />
  );
}
