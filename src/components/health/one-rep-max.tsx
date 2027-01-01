"use client";

import { useState } from "react";

import { Barbell } from "@/components/health/barbell";
import { Care } from "@/components/health/parts";
import { Segmented, Setting } from "@/components/image/fields";
import { cell, cellHead, Field, Panel } from "@/components/money/parts";
import { ResetButton } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { bars, loadBar, MAX_REPS, oneRepMax, repsAt, type Weight } from "@/lib/health/strength";
import { check } from "@/lib/money/format";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

type Form = Record<"weight" | "reps" | "unit" | "bar", string>;
const blank: Form = { weight: "", reps: "5", unit: "lb", bar: "45" };
const percents = [100, 95, 90, 85, 80, 75, 70, 65, 60, 50] as const;
const number = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** The most someone could lift once, and the bar that goes with it. */
export function OneRepMax() {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, { unit: ["lb", "kg"], bar: ["45", "35", "20", "15"] });
  const [percent, setPercent] = useState(100);
  const unit = form.unit as Weight;
  const bar = bars[unit].includes(Number(form.bar)) ? Number(form.bar) : bars[unit][0];
  const weight = check(form.weight, { min: 1, max: 1500, hint: "Type the weight you lifted, such as 185." });
  const reps = Math.min(MAX_REPS, Math.max(1, Number(form.reps) || 5));
  const result = weight.value === undefined ? undefined : oneRepMax(weight.value, reps);
  const shown = result ?? oneRepMax(unit === "lb" ? 185 : 85, reps);
  const load = loadBar((shown.value * percent) / 100, bar, unit);

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <Field label="Weight you lifted" unit={unit} placeholder={unit === "lb" ? "185" : "85"} value={form.weight} onChange={(value) => set({ weight: value })} problem={weight.problem} />
          <div>
            <p className="mb-2 text-sm leading-5 font-medium">How often, without a break</p>
            <div role="group" aria-label="Reps" className="grid grid-cols-6 gap-1.5 md:h-15 md:grid-cols-12">
              {Array.from({ length: MAX_REPS }, (_, index) => index + 1).map((value) => (
                <button key={value} type="button" aria-pressed={value === reps} aria-label={`${value} ${value === 1 ? "rep" : "reps"}`} onClick={() => set({ reps: String(value) })} className={cn("h-11 rounded-control border font-medium tabular-nums transition-colors duration-120 md:h-full", value === reps ? "border-brand-line bg-brand text-white" : "border-input hover:border-brand-line hover:bg-brand-tint")}>
                  {value}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="mt-6 rounded-panel bg-brand-tint p-4 md:p-6">
          <div className="grid items-center gap-6 md:grid-cols-[minmax(0,1fr)_minmax(0,1.35fr)]">
            <div>
              <p className="text-sm font-medium text-muted-foreground">{result ? "Your one rep max" : `An example with ${unit === "lb" ? "185 lb" : "85 kg"}`}</p>
              <p aria-live="polite" className={cn("text-[clamp(2.75rem,8vw,4rem)] leading-tight font-semibold tracking-[-0.03em] tabular-nums", !result && "text-tertiary")}>
                {Math.round(shown.value)} <span className="text-h2 font-medium tracking-normal">{unit}</span>
              </p>
              <p className="text-muted-foreground tabular-nums">{reps === 1 ? "You lifted it once, so this is it." : `Most likely ${Math.round(shown.low)} to ${Math.round(shown.high)} ${unit}`}</p>
            </div>
            <div>
              <Barbell key={`${load.total}${unit}`} side={load.side} unit={unit} />
              <p className="mt-3 text-center text-sm text-muted-foreground tabular-nums">
                <b className="font-semibold text-foreground">
                  {number(load.total)} {unit}
                </b>
                {percent < 100 && ` for ${percent}%`}: {load.side.length ? `${load.side.join(" + ")} on each side` : "just the bar"}
              </p>
            </div>
          </div>
        </div>
        <div className="mt-3 flex justify-end">
          <ResetButton disabled={untouched} onClick={reset} />
        </div>
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Measure in">
          <Segmented<Weight> label="Measure in" value={unit} onChange={(next) => set({ unit: next, bar: String(bars[next][0]) })} options={[{ value: "lb", label: "Pounds" }, { value: "kg", label: "Kilograms" }]} />
        </Setting>
        <Setting title="Your bar">
          <Segmented label="Your bar" value={String(bar)} onChange={(next) => set({ bar: next })} options={bars[unit].map((value) => ({ value: String(value), label: `${value} ${unit}` }))} />
        </Setting>
        <Care>{reps > 10 ? "With more than 10 reps, the estimate gets rough. A heavier weight for fewer reps is closer." : "Do not test your limit alone. Warm up, use the safety bars and have someone next to you."}</Care>
        <Setting title="Share">
          <CopyLink thing="result" hash={result ? link : undefined} />
        </Setting>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] xl:gap-6">
        <Panel id="percent" title="Weights for your training" hint="Tap a line to see it on the bar.">
          <table className="mt-4 w-full">
            <thead>
              <tr>
                {["Part of your max", "On the bar", "Reps, about"].map((head) => (
                  <th key={head} scope="col" className={cellHead}>
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {percents.map((value) => {
                const own = loadBar((shown.value * value) / 100, bar, unit);
                const chosen = value === percent;
                return (
                  <tr key={value} className={cn("h-11 border-t transition-colors duration-120", chosen ? "bg-brand-tint" : "hover:bg-subtle")}>
                    <th scope="row" className={cn(cell, "font-medium")}>
                      <button type="button" aria-pressed={chosen} onClick={() => setPercent(value)} className={cn("flex h-11 w-full items-center gap-3", chosen && "text-brand-text")}>
                        <span className="w-11 text-left">{value}%</span>
                        <span aria-hidden className="h-1.5 max-w-40 flex-1 overflow-hidden rounded-full bg-muted max-sm:hidden">
                          <span className="block h-full rounded-full bg-brand" style={{ width: `${value}%` }} />
                        </span>
                      </button>
                    </th>
                    <td className={cn(cell, "font-semibold")}>
                      {number(own.total)} {unit}
                    </td>
                    <td className={cn(cell, "text-muted-foreground")}>{repsAt(value)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
        <Panel id="formulas" title="Six formulas, one number" hint="Your result is their average.">
          <dl className="mt-3">
            {shown.all.map(({ name, value }) => (
              <div key={name} className="flex min-h-11 items-center justify-between gap-3 border-b py-2 last:border-b-0">
                <dt className="text-sm text-muted-foreground">{name}</dt>
                <dd className="font-semibold tabular-nums">
                  {number(value)} {unit}
                </dd>
              </div>
            ))}
          </dl>
        </Panel>
      </div>
    </div>
  );
}
