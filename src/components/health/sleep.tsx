"use client";

import { useState } from "react";
import { Check, Moon } from "lucide-react";

import { NightLine } from "@/components/health/night";
import { Care } from "@/components/health/parts";
import { ChoiceList, Range, Segmented, Setting } from "@/components/image/fields";
import { TimeField } from "@/components/time/parts";
import { Button } from "@/components/ui/button";
import { CopyLink, layout } from "@/components/units/parts";
import { ages, nights, writeHours, type Age } from "@/lib/health/sleep";
import { clockDigits, readTime, writeTime, type Half } from "@/lib/time/clock";
import { useForm } from "@/lib/use-form";
import { useNow } from "@/lib/use-now";
import { cn } from "@/lib/utils";

type Form = Record<"from" | "time" | "half" | "age" | "falling" | "cycle", string>;
const blank: Form = { from: "wake", time: "7:00", half: "am", age: "adult", falling: "15", cycle: "90" };
const between = (text: string, least: number, most: number, other: number) => {
  const value = Number(text);
  return value >= least && value <= most ? value : other;
};

/** Bedtimes that let a full sleep cycle end when the alarm rings. */
export function SleepCalculator() {
  const { form, set, link } = useForm<Form>(blank, { from: ["wake", "bed"], half: ["am", "pm"], age: ages.map(({ id }) => id) });
  const [chosen, setChosen] = useState<number>();
  const now = useNow(60_000);
  const from = form.from as "wake" | "bed";
  const typed = { text: form.time, half: form.half as Half };
  const time = readTime(typed)?.minutes;
  const age = ages.find(({ id }) => id === form.age)!;
  const falling = between(form.falling, 0, 60, 15);
  const cycle = between(form.cycle, 80, 110, 90);
  const list = nights({ from, time: time ?? 420, cycle, falling, hours: age.hours });
  const good = list.filter((night) => night.enough);
  const short = list.filter((night) => !night.enough).slice(0, 2);
  /** The night in the middle of what is advised, until someone chooses another one. */
  const usual = [...good].sort((a, b) => Math.abs(a.asleep - (age.hours[0] + age.hours[1]) * 30) - Math.abs(b.asleep - (age.hours[0] + age.hours[1]) * 30))[0];
  const night = list.find((one) => one.cycles === chosen) ?? usual ?? list[0];
  const goal = (one: typeof night) => writeTime(from === "wake" ? one.bed : one.wake);

  const card = (one: typeof night) => (
    <li key={one.cycles}>
      <button type="button" aria-pressed={one === night} onClick={() => setChosen(one.cycles)} className={cn("w-full rounded-control border px-4 py-3.5 text-left transition-colors duration-120", one === night ? "border-brand-line bg-brand-tint" : "border-border hover:border-brand-line")}>
        <span className={cn("block text-[clamp(1.5rem,5vw,2rem)] leading-10 font-semibold tracking-[-0.02em] tabular-nums", time === undefined && "text-tertiary")}>{time === undefined ? "–" : goal(one)}</span>
        <span className="flex flex-wrap items-center justify-between gap-x-3 text-sm text-muted-foreground tabular-nums">
          <span>
            {writeHours(one.asleep)}, {one.cycles} cycles
          </span>
          {one.enough && (
            <span className="flex items-center gap-1 font-medium text-success">
              <Check aria-hidden className="size-4" strokeWidth={2.25} />
              Enough
            </span>
          )}
        </span>
      </button>
    </li>
  );

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:items-end xl:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <div>
            <p className="mb-2 text-sm leading-5 font-medium">I know when I want to</p>
            <Segmented label="What you know" value={from} onChange={(next) => set({ from: next, ...(next === "bed" ? { time: "10:30", half: "pm" } : { time: "7:00", half: "am" }) })} options={[{ value: "wake", label: "Wake up" }, { value: "bed", label: "Go to bed" }]} className="*:h-10" />
            <Button
              variant="outline"
              className="mt-3 w-full"
              onClick={() => {
                const date = new Date(now ?? Date.now());
                const minutes = date.getHours() * 60 + date.getMinutes();
                set({ from: "bed", time: clockDigits(minutes, "12"), half: minutes >= 720 ? "pm" : "am" });
              }}
            >
              <Moon strokeWidth={1.75} />I am going to bed now
            </Button>
          </div>
          <TimeField large label={from === "wake" ? "Wake up at" : "Go to bed at"} value={typed} style="12" onChange={(value) => set({ time: value.text, half: value.half })} />
        </div>
        <h2 aria-live="polite" className="mt-6 text-h4 font-semibold">
          {from === "wake" ? "Go to bed at one of these times" : "Set your alarm to one of these times"}
        </h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">{good.map(card)}</ul>
        <div className="mt-4">
          <NightLine night={night} falling={falling} bed={time === undefined ? "–" : writeTime(night.bed)} wake={time === undefined ? "–" : writeTime(night.wake)} />
        </div>
        {short.length > 0 && (
          <>
            <h2 className="mt-6 text-h4 font-semibold">When the night has to be short</h2>
            <p className="mt-1 text-sm text-muted-foreground">Less than the {age.hours[0]} hours that are advised for this age. Fine for one night, but not for every night.</p>
            <ul className="mt-3 grid gap-3 sm:grid-cols-2">{short.map(card)}</ul>
          </>
        )}
      </div>
      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Your age">
          <ChoiceList<Age> label="Your age" value={age.id} onChange={(value) => set({ age: value })} choices={ages.map(({ id, name, hours }) => ({ value: id, label: name, note: `${hours[0]} to ${hours[1]} hours` }))} />
        </Setting>
        <Setting title="Fine tuning">
          <div className="grid gap-5">
            <Range label="Time to fall asleep" value={falling} onChange={(value) => set({ falling: String(value) })} min={0} max={60} step={5} format={(value) => `${value} min`} />
            <Range label="One sleep cycle" value={cycle} onChange={(value) => set({ cycle: String(value) })} min={80} max={110} step={5} format={(value) => `${value} min`} />
          </div>
        </Setting>
        <Care>Cycles are not equally long, so take the times as a guide. Enough hours matter more than the perfect minute. If you are often tired after a full night, talk to a doctor.</Care>
        <Setting title="Share">
          <CopyLink thing="plan" hash={time === undefined ? undefined : link.length > 1 ? link : "#from=wake"} />
        </Setting>
      </div>
    </div>
  );
}
