"use client";

import { useMemo, useRef } from "react";
import { Download, Plus, Printer, X } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { chartColors, Field, PartsBar } from "@/components/money/parts";
import { ResetButton } from "@/components/time/parts";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { CopyButton, layout } from "@/components/units/parts";
import { blankBudget, GROUPS, inPeriod, readBudget, RULES, type Group, type Line, type Rule } from "@/lib/money/budget";
import type { Pace } from "@/lib/money/everyday";
import { check, MONEY_OR_ZERO, usd, usdWhole, writePercent } from "@/lib/money/format";
import { csv, save as saveFile } from "@/lib/save-file";
import { printCard } from "@/lib/time/print-card";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

const groups: Record<Group, { title: string; hint: string; add: string; dot: string }> = {
  income: { title: "Income", hint: "After taxes, as it arrives in your account.", add: "Add income", dot: "bg-brand" },
  needs: { title: "Needs", hint: "What has to be paid.", add: "Add a need", dot: chartColors[0] },
  wants: { title: "Wants", hint: "What you could live without.", add: "Add a want", dot: chartColors[1] },
  savings: { title: "Savings", hint: "What you put away, and debt you pay off early.", add: "Add a saving", dot: chartColors[2] },
};
const paces: readonly { value: Pace; label: string }[] = [
  { value: "week", label: "a week" },
  { value: "twoWeeks", label: "every 2 weeks" },
  { value: "month", label: "a month" },
  { value: "year", label: "a year" },
];
const spending = ["needs", "wants", "savings"] as const;

/** A budget that stays in the browser: income, needs, wants and savings. */
export function BudgetCalculator({ aside }: { aside: React.ReactNode }) {
  const [saved, keep] = useSaved("allfreetools.budget");
  const budget = useMemo(() => readBudget(saved), [saved]);
  const { lines, per, rule } = budget;
  const form = useRef<HTMLDivElement>(null);

  const set = (change: Partial<typeof budget>) => keep(JSON.stringify({ ...budget, ...change }));
  const setLines = (group: Group, next: readonly Line[]) => set({ lines: { ...lines, [group]: next } });
  const amountOf = (line: Line) => inPeriod(check(line.amount, MONEY_OR_ZERO).value ?? 0, line.pace, per);
  const sum = (group: Group) => lines[group].reduce((total, line) => total + amountOf(line), 0);

  const income = sum("income");
  const parts = spending.map((group) => ({ name: groups[group].title, value: sum(group) }));
  const planned = parts.reduce((total, part) => total + part.value, 0);
  const left = income - planned;
  const started = income > 0 || planned > 0;
  const over = left < -0.005;

  const table = GROUPS.flatMap((group) =>
    lines[group].filter((line) => amountOf(line) > 0).map((line) => [groups[group].title, line.name.trim() || "No name", amountOf(line)] as const),
  );
  const sums = [["Income", income], ...parts.map((part) => [part.name, part.value] as const), [over ? "Missing" : "Left over", Math.abs(left)]] as const;

  function add(group: Group) {
    const id = Math.max(...GROUPS.flatMap((name) => lines[name].map((line) => line.id)), 0) + 1;
    setLines(group, [...lines[group], { id, name: "", amount: "", pace: "month" }]);
    // Ready to type a name, once the new line is there.
    requestAnimationFrame(() => form.current?.querySelector<HTMLInputElement>(`[data-line="${id}"] input`)?.focus());
  }

  return (
    <div className={layout.page}>
      <div className="min-w-0">
        <div ref={form} className={layout.card}>
          {GROUPS.map((group) => (
            <section key={group} aria-labelledby={`${group}-title`} className="border-t py-6 first:border-t-0 first:pt-0 last:pb-0">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 id={`${group}-title`} className="flex items-center gap-2.5 text-h4 font-semibold">
                    <span aria-hidden className={cn("size-2.5 rounded-[3px]", groups[group].dot)} />
                    {groups[group].title}
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">{groups[group].hint}</p>
                </div>
                <p className="shrink-0 text-right">
                  <span className="block text-h4 font-semibold tabular-nums">{usdWhole(sum(group))}</span>
                  <span className="block text-sm text-tertiary">a {per}</span>
                </p>
              </div>
              <ul className="mt-4 grid gap-4 sm:gap-2.5">
                {lines[group].map((line, index) => {
                  const change = (next: Partial<Line>) =>
                    setLines(
                      group,
                      lines[group].map((other) => (other === line ? { ...other, ...next } : other)),
                    );
                  const name = line.name.trim() || `${groups[group].title}, line ${index + 1}`;
                  return (
                    <li
                      key={line.id}
                      data-line={line.id}
                      className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_2.25rem] items-start gap-2 sm:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)_9.25rem_2.25rem]"
                    >
                      <input
                        aria-label={`${groups[group].title}, line ${index + 1}: name`}
                        value={line.name}
                        maxLength={40}
                        placeholder="Name"
                        autoComplete="off"
                        onChange={(event) => change({ name: event.target.value })}
                        className="h-11 w-full min-w-0 rounded-control border border-input bg-background px-3 transition-colors duration-120 placeholder:text-tertiary/60 hover:border-brand-line max-sm:col-span-2"
                      />
                      <button
                        type="button"
                        aria-label={`Remove ${name}`}
                        title="Remove"
                        onClick={() =>
                          setLines(
                            group,
                            lines[group].filter((other) => other !== line),
                          )
                        }
                        className="grid h-11 w-9 place-items-center rounded-control text-tertiary transition-colors duration-120 hover:text-foreground sm:order-last"
                      >
                        <X aria-hidden className="size-4.5" strokeWidth={1.75} />
                      </button>
                      <Field
                        small
                        hideLabel
                        label={`${name}: amount`}
                        unit="$"
                        placeholder="0"
                        value={line.amount}
                        onChange={(amount) => change({ amount })}
                        problem={check(line.amount, MONEY_OR_ZERO).problem && "Type an amount."}
                      />
                      <NativeSelect
                        aria-label={`${name}: how often`}
                        value={line.pace}
                        onChange={(event) => change({ pace: event.target.value as Pace })}
                        className="max-sm:col-span-2 [&_select]:pl-3"
                      >
                        {paces.map((pace) => (
                          <option key={pace.value} value={pace.value}>
                            {pace.label}
                          </option>
                        ))}
                      </NativeSelect>
                    </li>
                  );
                })}
              </ul>
              <button
                type="button"
                disabled={lines[group].length >= 100}
                onClick={() => add(group)}
                className="mt-2.5 -ml-2 flex h-10 items-center gap-2 rounded-control px-2 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint"
              >
                <Plus aria-hidden className="size-4.5" strokeWidth={1.75} />
                {groups[group].add}
              </button>
            </section>
          ))}
        </div>
        {/* On phones the result is far below, so it stays in sight while the form is. */}
        <div aria-hidden className="sticky bottom-0 z-10 -mx-(--layout-margin) mt-3 flex items-center justify-between border-t bg-card px-(--layout-margin) py-3 lg:hidden">
          <span className="text-sm font-medium text-muted-foreground">{over ? "You are short by" : `Left over a ${per}`}</span>
          <span className={cn("text-h3 font-semibold tabular-nums", over && "text-error")}>{started ? usd(Math.abs(left)) : "–"}</span>
        </div>
      </div>

      <div className="lg:sticky lg:top-5">
        <div className="rounded-panel border border-input bg-card p-5">
          <Segmented
            label="Show amounts for"
            value={per}
            onChange={(next) => set({ per: next })}
            options={[
              { value: "month", label: "Per month" },
              { value: "year", label: "Per year" },
            ]}
          />
          <div className={cn("mt-4 flex items-center justify-between rounded-control py-4 pr-2 pl-4", over ? "bg-error-soft" : "bg-brand-tint")}>
            <div aria-live="polite" className="min-w-0">
              <p className="text-sm font-medium text-muted-foreground">{over ? "You are short by" : `Left over a ${per}`}</p>
              <p className={cn("text-[1.875rem] leading-9.5 font-semibold tracking-[-0.02em] tabular-nums", over && "text-error")}>{started ? usd(Math.abs(left)) : "–"}</p>
              <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
                {!started
                  ? "Fill in what comes in and goes out."
                  : over
                    ? "More goes out than comes in."
                    : left < 0.005
                      ? "Every dollar has a job."
                      : `${writePercent((left / income) * 100)} of your income`}
              </p>
            </div>
            <CopyButton text={started ? usd(left) : undefined} label="Copy the amount" />
          </div>
          {planned > 0 && <PartsBar title="Where it goes" parts={[...parts, ...(left > 0 ? [{ name: "Left over", value: left }] : [])]} write={usdWhole} />}

          <div className="mt-5 border-t pt-5">
            <Setting title="Compare with a rule" hint="Needs, wants and savings in percent of your income. It is a rule of thumb, and rent alone can break it.">
              <Segmented<Rule>
                label="Rule"
                value={rule}
                onChange={(next) => set({ rule: next })}
                options={(Object.keys(RULES) as Rule[]).map((value) => ({ value, label: value.replaceAll("-", "/") }))}
              />
              <ul className="mt-4 grid gap-4 tabular-nums">
                {spending.map((group, index) => {
                  const goal = RULES[rule][index];
                  const share = income ? (parts[index].value / income) * 100 : 0;
                  return (
                    <li key={group}>
                      <div className="flex justify-between gap-3 text-sm">
                        <span className="font-medium">
                          {groups[group].title} <span className="font-normal text-tertiary">{goal}%</span>
                        </span>
                        <span className="text-muted-foreground">
                          {income > 0 && (
                            <>
                              <b className="font-semibold text-foreground">{usdWhole(parts[index].value)}</b> of {usdWhole((income * goal) / 100)}
                            </>
                          )}
                        </span>
                      </div>
                      <div aria-hidden className="relative mt-2 h-2 rounded-full bg-muted">
                        <span
                          className={cn("absolute inset-y-0 left-0 rounded-full transition-[width] duration-350 ease-lift", chartColors[index])}
                          style={{ width: `${Math.min(100, share)}%` }}
                        />
                        <span className="absolute -inset-y-1 w-0.5 -translate-x-1/2 rounded-full bg-foreground ring-2 ring-background" style={{ left: `${goal}%` }} />
                      </div>
                    </li>
                  );
                })}
              </ul>
            </Setting>
            <Setting title="Save or print">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  disabled={!table.length}
                  onClick={() =>
                    printCard({
                      title: `Budget for a ${per}`,
                      facts: [],
                      heads: ["Group", "Name", `A ${per}`],
                      rows: table.map(([group, name, amount]) => [group, name, usd(amount)]),
                      sums: sums.map(([name, value]) => [name, usd(value)]),
                      numbers: true,
                    })
                  }
                >
                  <Printer strokeWidth={1.75} />
                  Print
                </Button>
                <Button
                  variant="outline"
                  disabled={!table.length}
                  onClick={() =>
                    saveFile(
                      csv([
                        ["Group", "Name", `Amount a ${per}`],
                        ...table.map(([group, name, amount]) => [group, name, amount.toFixed(2)]),
                        [],
                        ...sums.map(([name, value]) => [name, "", value.toFixed(2)]),
                      ]),
                      "budget.csv",
                    )
                  }
                >
                  <Download strokeWidth={1.75} />
                  CSV
                </Button>
              </div>
              <div className="mt-3 flex items-center justify-between gap-3">
                <p className="text-sm text-tertiary">It stays in this browser.</p>
                <div className="-mr-3">
                  <ResetButton disabled={JSON.stringify(lines) === JSON.stringify(blankBudget.lines)} onClick={() => keep(null)}>
                    Start over
                  </ResetButton>
                </div>
              </div>
            </Setting>
          </div>
        </div>
        <div className="mt-5">{aside}</div>
      </div>
    </div>
  );
}
