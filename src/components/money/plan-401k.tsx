"use client";

import { Download } from "lucide-react";

import { Range, Segmented, Setting } from "@/components/image/fields";
import { MoneyChart } from "@/components/money/chart";
import { Callout, Field, Panel, PartsBar } from "@/components/money/parts";
import { YearTable } from "@/components/money/year-table";
import { Answer, ResetButton } from "@/components/time/parts";
import { Button } from "@/components/ui/button";
import { CopyLink, layout } from "@/components/units/parts";
import { check, MONEY, MONEY_OR_ZERO, PERCENT, usdWhole, type Limit } from "@/lib/money/format";
import { catchUpAt, LIMITS, plan401k, today, type Plan } from "@/lib/money/growth";
import { csv, save } from "@/lib/save-file";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

type Form = Record<"age" | "retireAt" | "salary" | "balance" | "own" | "matching" | "match" | "matchUpTo" | "rate" | "raise" | "inflation", string>;

const blank: Form = { age: "", retireAt: "", salary: "", balance: "", own: "6", matching: "yes", match: "50", matchUpTo: "6", rate: "6", raise: "3", inflation: "2.5" };
const allowed = { matching: ["yes", "no"] } as const;
const AGE: Limit = { min: 16, max: 80, whole: true, hint: "Type an age from 16 to 80." };
const RATE: Limit = { max: 15, hint: "Type 0 to 15." };
const MATCH: Limit = { max: 300, hint: "Type 0 to 300." };

/** What a 401(k) could hold on the first day of retirement. */
export function Plan401k({ aside }: { aside: React.ReactNode }) {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const age = check(form.age, AGE);
  const later = check(form.retireAt, { min: (age.value ?? 16) + 1, max: 85, whole: true, hint: `Type an age from ${(age.value ?? 16) + 1} to 85.` });
  const salary = check(form.salary, MONEY);
  const balance = check(form.balance, MONEY_OR_ZERO);
  const own = Math.min(50, Math.max(0, Number(form.own) || 0));
  const matching = form.matching === "yes";
  const match = check(form.match, MATCH);
  const upTo = check(form.matchUpTo, PERCENT);
  const rate = check(form.rate, RATE);
  const raise = check(form.raise, RATE);
  const inflation = check(form.inflation, RATE);

  const ready = age.value !== undefined && later.value !== undefined && salary.value !== undefined && !balance.problem;
  const settings = {
    own,
    match: matching ? (match.value ?? 0) : 0,
    matchUpTo: matching ? (upTo.value ?? 0) : 0,
    rate: rate.value ?? 0,
    raise: raise.value ?? 0,
    inflation: inflation.value ?? 0,
  };
  const plan: Plan | undefined = ready ? { ...settings, age: age.value!, retireAt: later.value!, salary: salary.value!, balance: balance.value ?? 0 } : undefined;
  const rows = plan ? plan401k(plan) : [];
  const end = rows.at(-1);
  const first = rows[0];
  const years = rows.length;
  const now = (amount: number) => today(amount, plan?.inflation ?? 0, years);

  /** The match that is left behind in the first year. */
  const missed = plan && first && matching ? (Math.max(0, (plan.salary * plan.matchUpTo) / 100 - first.own) * plan.match) / 100 : 0;
  const most = plan ? LIMITS.own + catchUpAt(plan.age) : LIMITS.own;
  const parts = end && [
    { name: "Your money", value: end.ownSum },
    { name: "Growth", value: end.growthSum },
    ...(end.employerSum ? [{ name: "Your employer", value: end.employerSum }] : []),
  ];
  const others = plan
    ? [own, own + 1, own + 2, own + 3, own + 5, own + 10]
        .filter((percent) => percent <= 30 || percent === own)
        .map((percent) => ({ percent, row: plan401k({ ...plan, own: percent }) }))
    : [];
  const heads = ["Age", "Salary", "You", "Employer", "Balance"];
  const group = plan && (plan.age < 50 ? 0 : catchUpAt(plan.age) === LIMITS.superCatchUp ? 2 : 1);

  return (
    <div className={layout.page}>
      <div className="grid min-w-0 gap-5 xl:gap-6">
        <div className={layout.card}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Field label="Your age" placeholder="30" value={form.age} onChange={(text) => set({ age: text })} problem={age.problem} />
              <Field label="Retire at" placeholder="67" value={form.retireAt} onChange={(text) => set({ retireAt: text })} problem={later.problem} />
            </div>
            <Field label="Pay in a year, before taxes" unit="$" placeholder="60,000" value={form.salary} onChange={(text) => set({ salary: text })} problem={salary.problem} />
            <Field label="In your 401(k) now" unit="$" placeholder="0" value={form.balance} onChange={(text) => set({ balance: text })} problem={balance.problem} />
            <div className="flex flex-col">
              <Range
                label="You put in"
                min={0}
                max={30}
                step={1}
                value={Math.min(30, own)}
                onChange={(value) => set({ own: String(value) })}
                format={(value) => `${value}% of your pay`}
              />
              <div className="mt-1 flex items-center justify-between gap-3">
                <p className="text-sm text-muted-foreground tabular-nums">{first ? `${usdWhole(first.own)} in the first year` : "Drag to change it."}</p>
                <div className="-mr-3">
                  <ResetButton disabled={untouched} onClick={reset} />
                </div>
              </div>
            </div>
          </div>
          <Answer
            className="mt-5"
            title={later.value !== undefined ? `At ${later.value} you could have` : "When you retire you could have"}
            copyText={end && usdWhole(end.balance)}
            note={
              end
                ? plan!.inflation
                  ? `${usdWhole(now(end.balance))} in today's money`
                  : `After ${years} year${years === 1 ? "" : "s"}`
                : "Fill in your age, when you retire and your pay."
            }
          >
            {end ? usdWhole(end.balance) : "–"}
          </Answer>
          {parts && <PartsBar title="Where it comes from" parts={parts} write={usdWhole} />}
          {missed > 0.5 && (
            <Callout title={`You leave ${usdWhole(missed)} a year behind`}>
              Your employer matches up to {plan!.matchUpTo}% of your pay, and you put in {own}%.{" "}
              <button
                type="button"
                className="font-semibold text-brand-text underline underline-offset-2"
                onClick={() => set({ own: String(Math.min(30, Math.ceil(plan!.matchUpTo))) })}
              >
                Change it to {Math.min(30, Math.ceil(plan!.matchUpTo))}%
              </button>
            </Callout>
          )}
          {first?.capped && (
            <Callout title="More than the IRS allows">
              {own}% of your pay is above the {LIMITS.year} limit of {usdWhole(most)}, so the page counts {usdWhole(first.own)}.
            </Callout>
          )}
        </div>
        {plan ? (
          <Panel id="growth" title="How it could grow">
            <Growth plan={plan} />
          </Panel>
        ) : (
          <Panel
            id="growth"
            title="An example"
            hint="Someone aged 30 who earns $60,000 and retires at 67, with the settings on this page."
            actions={
              <Button size="sm" variant="outline" onClick={() => set({ age: "30", retireAt: "67", salary: "60,000" })}>
                Use this example
              </Button>
            }
          >
            <Growth plan={{ ...settings, age: 30, retireAt: 67, salary: 60_000, balance: 0 }} />
          </Panel>
        )}
      </div>

      <div>
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="Employer match">
            <Segmented
              label="Does your employer match?"
              value={form.matching}
              onChange={(next) => set({ matching: next })}
              options={[
                { value: "yes", label: "With a match" },
                { value: "no", label: "No match" },
              ]}
            />
            {matching && (
              <>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <Field small label="They add" unit="%" value={form.match} onChange={(text) => set({ match: text })} problem={match.problem} />
                  <Field small label="Up to" unit="% of pay" value={form.matchUpTo} onChange={(text) => set({ matchUpTo: text })} problem={upTo.problem && "Type 0 to 100."} />
                </div>
                <p className="mt-2 text-sm text-tertiary tabular-nums">
                  {(match.value ?? 0) / 100 === 1 ? "A dollar" : `${Math.round(match.value ?? 0)} cents`} for every dollar you put in, until you reach {upTo.value ?? 0}% of your
                  pay.
                </p>
              </>
            )}
          </Setting>
          <Setting title="What you expect" hint="Nobody knows these. Try a lower return as well.">
            <div className="grid grid-cols-3 gap-2">
              <Field small label="Return" unit="%" value={form.rate} onChange={(text) => set({ rate: text })} problem={rate.problem} />
              <Field small label="Raises" unit="%" value={form.raise} onChange={(text) => set({ raise: text })} problem={raise.problem} />
              <Field small label="Inflation" unit="%" value={form.inflation} onChange={(text) => set({ inflation: text })} problem={inflation.problem} />
            </div>
          </Setting>
          <Setting title={`Limits for ${LIMITS.year}`} hint="Employee money only, from IRS Notice 2026-66. Your plan can have lower ones.">
            <dl className="text-sm tabular-nums">
              {(
                [
                  ["Under 50", LIMITS.own],
                  ["50 to 59, and from 64", LIMITS.own + LIMITS.catchUp],
                  ["60 to 63", LIMITS.own + LIMITS.superCatchUp],
                ] as const
              ).map(([name, value], index) => (
                <div
                  key={name}
                  className={cn("flex h-10 items-center justify-between rounded-[0.375rem] px-2.5", group === index ? "bg-brand-tint font-semibold" : "text-muted-foreground")}
                >
                  <dt>{name}</dt>
                  <dd className="font-semibold text-foreground">{usdWhole(value)}</dd>
                </div>
              ))}
            </dl>
          </Setting>
          <Setting title="Save or share">
            <div className="grid gap-3">
              <Button
                variant="outline"
                disabled={!end}
                onClick={() =>
                  save(
                    csv([heads, ...rows.map((row) => [String(row.age), row.salary.toFixed(2), row.own.toFixed(2), row.employer.toFixed(2), row.balance.toFixed(2)])]),
                    "401k.csv",
                  )
                }
              >
                <Download strokeWidth={1.75} />
                Download as CSV
              </Button>
              <CopyLink thing="plan" hash={end && link} />
            </div>
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 xl:gap-6">
        {end && plan && (
          <>
            <Panel id="more" title="If you put in a little more" hint="Everything else stays the same. Tap one to use it.">
              <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
                {others.map(({ percent, row }, index) => (
                  <li key={percent}>
                    <button
                      type="button"
                      aria-pressed={!index}
                      onClick={() => set({ own: String(percent) })}
                      className={cn(
                        "w-full rounded-control border p-3.5 text-left tabular-nums transition-colors duration-120 sm:p-4",
                        index ? "border-border hover:border-brand-line" : "border-brand-line bg-brand-tint",
                      )}
                    >
                      <span className={cn("block text-sm font-medium", index ? "text-muted-foreground" : "text-brand-text")}>
                        {index ? `With ${percent}%` : `You now, ${percent}%`}
                      </span>
                      <span className="mt-1.5 block text-h4 font-semibold sm:text-[1.25rem] sm:leading-7">{usdWhole(row.at(-1)!.balance)}</span>
                      <span className="mt-0.5 block text-sm text-tertiary">{index ? `${usdWhole(row.at(-1)!.balance - end.balance)} more` : `at ${plan.retireAt}`}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </Panel>
            <Panel id="years" title="Year by year">
              <YearTable
                heads={heads}
                wide={[1]}
                rows={rows.map((row) => ({ name: String(row.age), values: [usdWhole(row.salary), usdWhole(row.own), usdWhole(row.employer), usdWhole(row.balance)] }))}
              />
            </Panel>
          </>
        )}
        <div className="lg:hidden">{aside}</div>
      </div>
    </div>
  );
}

function Growth({ plan }: { plan: Plan }) {
  const rows = plan401k(plan);
  const matched = rows.at(-1)!.employerSum > 0;
  return (
    <MoneyChart
      label="The balance of the 401(k) at each age, split into your money, the employer's money and growth."
      kind={rows.length > 1 ? "areas" : "columns"}
      // Growth keeps its color with and without a match.
      series={["Your money", "Growth", ...(matched ? ["Your employer"] : [])]}
      total="Balance"
      points={[
        ...(rows.length > 1 ? [{ name: String(plan.age), title: `Age ${plan.age}`, values: [plan.balance, 0, ...(matched ? [0] : [])] }] : []),
        ...rows.map((row) => ({ name: String(row.age), title: `Age ${row.age}`, values: [row.ownSum, row.growthSum, ...(matched ? [row.employerSum] : [])] })),
      ]}
    />
  );
}
