"use client";

import NextLink from "next/link";

import { Plate, macroColors } from "@/components/health/plate";
import { Care, whole } from "@/components/health/parts";
import { Setting } from "@/components/image/fields";
import { Examples, Field, Panel, Stepper } from "@/components/money/parts";
import { CopyButton, CopyLink, layout } from "@/components/units/parts";
import { gramsOf, macros, splits, type Split } from "@/lib/health/body";
import { check } from "@/lib/money/format";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

type Form = Record<"calories" | "carbs" | "protein" | "meals", string>;
const blank: Form = { calories: "", carbs: "50", protein: "20", meals: "3" };
const EXAMPLE = 2000;

function readSplit({ carbs, protein }: Form): Split {
  const c = Number(carbs);
  const p = Number(protein);
  // A changed link could hold anything.
  return Number.isInteger(c) && Number.isInteger(p) && c >= 5 && p >= 5 && c + p <= 95 ? { carbs: c, protein: p, fat: 100 - c - p } : { carbs: 50, protein: 20, fat: 30 };
}

/** Cuts the calories of a day into carbs, protein and fat. */
export function MacroCalculator() {
  const { form, set, reset, untouched, link } = useForm<Form>(blank);
  const split = readSplit(form);
  const calories = check(form.calories, { min: 1200, max: 10_000, hint: "Type 1,200 to 10,000 calories. Eating less than 1,200 is only safe with a doctor." });
  const meals = Math.min(8, Math.max(1, Number(form.meals) || 3));
  const amount = calories.value ?? EXAMPLE;
  const rows = macros.map((macro) => ({ ...macro, percent: split[macro.id], grams: gramsOf(amount, split[macro.id], macro.calories) }));
  const text = `${whole(amount)} calories a day: ${rows.map((row) => `${whole(row.grams)} g ${row.name.toLowerCase()}`).join(", ")}`;
  const typed = calories.value !== undefined;

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <Field label="Calories a day" unit="calories" placeholder="2,000" value={form.calories} onChange={(value) => set({ calories: value })} problem={calories.problem} />
        <Examples
          label="Ready splits"
          items={splits.map(({ name, split: own }) => ({
            name,
            detail: `${own.carbs} · ${own.protein} · ${own.fat}`,
            chosen: own.carbs === split.carbs && own.protein === split.protein,
            onPick: () => set({ carbs: String(own.carbs), protein: String(own.protein) }),
          }))}
          onReset={untouched ? undefined : reset}
        />
        <div className="mt-5 grid items-center gap-6 rounded-panel bg-brand-tint p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] md:p-6 xl:gap-10">
          <div>
            <Plate split={split} onChange={(next) => set({ carbs: String(next.carbs), protein: String(next.protein) })} />
            <p className="mt-3 text-center text-sm text-muted-foreground">Drag the white dots to cut the plate your way.</p>
          </div>
          <div>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-h4 font-semibold">{typed ? "Your day" : `An example with ${whole(EXAMPLE)} calories`}</h2>
              <CopyButton text={typed ? text : undefined} label="Copy the result" />
            </div>
            <ul aria-live="polite">
              {rows.map((row) => {
                const usual = row.percent >= row.range[0] && row.percent <= row.range[1];
                return (
                  <li key={row.id} className="border-b border-brand-line/15 py-4 last:border-b-0">
                    <p className="flex items-baseline justify-between gap-3">
                      <span className="flex items-center gap-2.5 font-medium">
                        <span aria-hidden className="size-3.5 rounded-[4px]" style={{ background: macroColors[row.id] }} />
                        {row.name}
                      </span>
                      <span className={cn("text-[1.75rem] leading-8 font-semibold tracking-[-0.02em] tabular-nums", !typed && "text-tertiary")}>{whole(row.grams)} g</span>
                    </p>
                    <p className="mt-1 flex justify-between gap-3 text-sm text-muted-foreground tabular-nums">
                      <span>{row.food}</span>
                      <span className="shrink-0">{whole((amount * row.percent) / 100)} calories</span>
                    </p>
                    <p className={cn("mt-1 text-sm", usual ? "text-tertiary" : "font-medium text-warning")}>
                      {usual ? `Inside the usual ${row.range[0]} to ${row.range[1]}%` : `${row.percent < row.range[0] ? "Below" : "Above"} the usual ${row.range[0]} to ${row.range[1]}%`}
                    </p>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Meals">
          <Stepper small label="Meals and snacks a day" name="meal" value={meals} max={8} onChange={(value) => set({ meals: String(value) })} />
        </Setting>
        <Setting title="You do not know your calories?">
          <NextLink href="/tools/health-fitness/tdee-calculator/" className="font-medium text-brand-text underline underline-offset-4">
            Work them out first
          </NextLink>
        </Setting>
        <Care>The usual ranges are for healthy adults. With diabetes, a kidney disease or a pregnancy, ask a doctor or dietitian for your numbers.</Care>
        <Setting title="Share">
          <CopyLink thing="split" hash={typed ? link : undefined} />
        </Setting>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Panel id="meals" title={meals === 1 ? "In one meal" : `In each of ${meals} meals`} hint="If you eat the same amount every time.">
          <ul className="mt-4 grid gap-3 sm:grid-cols-4">
            <li className="rounded-control border border-border px-4 py-3">
              <p className="text-sm text-muted-foreground">Calories</p>
              <p className="text-h3 font-semibold tabular-nums">{whole(amount / meals)}</p>
            </li>
            {rows.map((row) => (
              <li key={row.id} className="rounded-control border border-border px-4 py-3">
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <span aria-hidden className="size-2.5 rounded-[3px]" style={{ background: macroColors[row.id] }} />
                  {row.name}
                </p>
                <p className="text-h3 font-semibold tabular-nums">{whole(row.grams / meals)} g</p>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
