"use client";

import { Download } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { MoneyChart } from "@/components/money/chart";
import { Examples, Field, Panel, PartsBar, Stats } from "@/components/money/parts";
import { YearTable } from "@/components/money/year-table";
import { Answer } from "@/components/time/parts";
import { Button } from "@/components/ui/button";
import { CopyLink, layout } from "@/components/units/parts";
import { check, MONEY, MONEY_OR_ZERO, usd, usdWhole, writePercent, type Limit } from "@/lib/money/format";
import { depositFor, grow, today, type Compounding } from "@/lib/money/growth";
import { csv, save } from "@/lib/save-file";
import { useForm } from "@/lib/use-form";

type Form = Record<"find" | "start" | "deposit" | "every" | "rate" | "years" | "goal" | "times" | "when" | "inflation", string>;

const blank: Form = { find: "value", start: "", deposit: "", every: "month", rate: "", years: "", goal: "", times: "12", when: "end", inflation: "" };
const allowed = { find: ["value", "deposit"], every: ["month", "year"], times: ["1", "4", "12", "365"], when: ["end", "start"] } as const;
const RATE: Limit = { max: 30, hint: "Type a rate from 0 to 30, such as 5." };
const YEARS: Limit = { min: 1, max: 60, whole: true, hint: "Type 1 to 60 full years." };

const examples = [
  { name: "$10,000 once", form: { start: "10,000", deposit: "", rate: "5", years: "10" } },
  { name: "$200 a month", form: { start: "", deposit: "200", every: "month", rate: "5", years: "20" } },
  { name: "Both", form: { start: "10,000", deposit: "200", every: "month", rate: "5", years: "30" } },
];

/** What savings grow to, or what has to be saved to reach a goal. */
export function FutureValue({ aside }: { aside: React.ReactNode }) {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const planning = form.find === "deposit";
  const every = form.every as "month" | "year";
  const start = check(form.start, MONEY_OR_ZERO);
  const deposit = check(form.deposit, MONEY_OR_ZERO);
  const goal = check(form.goal, MONEY);
  const rate = check(form.rate, RATE);
  const years = check(form.years, YEARS);
  const inflation = check(form.inflation, RATE);

  const base = { start: start.value ?? 0, every, rate: rate.value ?? 0, years: years.value ?? 0, compounding: Number(form.times) as Compounding, early: form.when === "start" };
  const wrong = start.problem ?? (planning ? goal.problem : deposit.problem);
  const ready = rate.value !== undefined && years.value !== undefined && !wrong && (planning ? goal.value !== undefined : Boolean(start.value || deposit.value));
  // Rounded up to the cent, so the goal is reached and not missed by one.
  const needed = ready && planning ? Math.max(0, Math.ceil(depositFor(goal.value!, base) * 100 - 1e-6)) / 100 : undefined;
  const rows = ready ? grow({ ...base, deposit: needed ?? deposit.value ?? 0 }) : [];
  const end = rows.at(-1);
  const now = end && inflation.value ? today(end.balance, inflation.value, rows.length) : undefined;
  const heads = ["Year", "Paid in", "Interest", "Balance"];

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <Segmented
          label="What to work out"
          value={form.find}
          onChange={(find) => set({ find })}
          options={[
            { value: "value", label: "What it grows to" },
            { value: "deposit", label: "What to save" },
          ]}
          className="mb-5 max-[22rem]:*:px-1 max-[22rem]:*:text-[0.8125rem]"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="You start with" unit="$" placeholder="10,000" value={form.start} onChange={(text) => set({ start: text })} problem={start.problem} />
          {planning ? (
            <Field label="You want to have" unit="$" placeholder="100,000" value={form.goal} onChange={(text) => set({ goal: text })} problem={goal.problem} />
          ) : (
            <Field
              label="You add"
              unit="$"
              placeholder="200"
              value={form.deposit}
              onChange={(text) => set({ deposit: text })}
              problem={deposit.problem}
              after={<Every value={every} onChange={(next) => set({ every: next })} />}
            />
          )}
          <Field label="Interest rate" unit="% a year" placeholder="5" value={form.rate} onChange={(text) => set({ rate: text })} problem={rate.problem} />
          <Field label="For how long" unit="years" placeholder="20" value={form.years} onChange={(text) => set({ years: text })} problem={years.problem} />
        </div>
        <Examples
          label="Examples"
          items={
            planning
              ? []
              : examples.map((item) => ({
                  name: item.name,
                  chosen: Object.entries(item.form).every(([key, value]) => form[key as keyof Form] === value),
                  onPick: () => set(item.form),
                }))
          }
          onReset={untouched ? undefined : reset}
        />
        <Answer
          className="mt-5"
          title={planning ? `You need to add each ${every}` : `After ${rows.length || "…"} year${rows.length === 1 ? "" : "s"}`}
          copyText={end && usd(planning ? needed! : end.balance)}
          note={
            !end
              ? planning
                ? "Fill in the goal, the rate and the years."
                : "Fill in an amount, the rate and the years."
              : planning
                ? needed
                  ? `To have ${usdWhole(goal.value!)} in ${rows.length} years`
                  : "What you start with gets there on its own."
                : now
                  ? `${usdWhole(now)} in today's money`
                  : deposit.value
                    ? `With ${usd(deposit.value)} each ${every}`
                    : `From ${usd(base.start)}`
          }
        >
          {end ? usd(planning ? needed! : end.balance) : "–"}
        </Answer>
        <Stats
          items={[
            { name: "You put in", value: end && usdWhole(end.paidIn) },
            { name: "Interest", value: end && usdWhole(end.interest) },
            { name: "Your money grew by", value: end && end.paidIn ? writePercent((end.interest / end.paidIn) * 100) : undefined },
          ]}
        />
        {end && (
          <PartsBar
            title={`The balance after ${rows.length} years`}
            parts={[
              { name: "Paid in", value: end.paidIn },
              { name: "Interest", value: end.interest },
            ]}
            write={usdWhole}
          />
        )}
      </div>

      <div>
        <div className="rounded-panel border border-input bg-card p-5">
          {planning && (
            <Setting title="You add">
              <Segmented
                label="How often you add money"
                value={every}
                onChange={(next) => set({ every: next })}
                options={[
                  { value: "month", label: "Every month" },
                  { value: "year", label: "Every year" },
                ]}
              />
            </Setting>
          )}
          <Setting title="Interest is added" hint="Banks often add it daily or monthly. More often makes a little more.">
            <Segmented
              label="How often interest is added"
              value={form.times}
              onChange={(times) => set({ times })}
              options={[
                { value: "365", label: "Daily" },
                { value: "12", label: "Monthly" },
                { value: "4", label: "Quarterly" },
                { value: "1", label: "Yearly" },
              ]}
              className="*:px-0 *:text-[0.8125rem]"
            />
          </Setting>
          <Setting title="You add money at the" hint={`Of each ${every}. At the start it earns a little more.`}>
            <Segmented
              label="When you add money"
              value={form.when}
              onChange={(when) => set({ when })}
              options={[
                { value: "start", label: "Start" },
                { value: "end", label: "End" },
              ]}
            />
          </Setting>
          <Setting title="Rising prices">
            <Field
              small
              label="Inflation"
              unit="% a year"
              placeholder="0"
              value={form.inflation}
              onChange={(text) => set({ inflation: text })}
              problem={inflation.problem}
              note={now ? undefined : "Shows what the amount buys at today's prices."}
            />
            {now !== undefined && end && (
              <p className="mt-2 text-sm text-muted-foreground tabular-nums">
                {usdWhole(end.balance)} then buys what <b className="font-semibold text-foreground">{usdWhole(now)}</b> buys now.
              </p>
            )}
          </Setting>
          <Setting title="Save or share">
            <div className="grid gap-3">
              <Button
                variant="outline"
                disabled={!end}
                onClick={() =>
                  save(csv([heads, ...rows.map((row) => [String(row.year), row.paidIn.toFixed(2), row.interest.toFixed(2), row.balance.toFixed(2)])]), "future-value.csv")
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
        {end && (
          <>
            <Panel id="growth" title="How it grows">
              <MoneyChart
                label="The balance at the end of each year, split into money paid in and interest."
                kind="columns"
                series={["Paid in", "Interest"]}
                total="Balance"
                points={rows.map((row) => ({ name: String(row.year), title: `After ${row.year} year${row.year === 1 ? "" : "s"}`, values: [row.paidIn, row.interest] }))}
              />
            </Panel>
            <Panel id="years" title="Year by year">
              <YearTable heads={heads} rows={rows.map((row) => ({ name: String(row.year), values: [usdWhole(row.paidIn), usdWhole(row.interest), usdWhole(row.balance)] }))} />
            </Panel>
          </>
        )}
        <div className="lg:hidden">{aside}</div>
      </div>
    </div>
  );
}

function Every({ value, onChange }: { value: "month" | "year"; onChange: (value: "month" | "year") => void }) {
  return (
    <Segmented
      label="How often you add money"
      value={value}
      onChange={onChange}
      options={[
        { value: "month", label: "Monthly" },
        { value: "year", label: "Yearly" },
      ]}
      className="mr-2 w-37 shrink-0 *:px-0"
    />
  );
}
