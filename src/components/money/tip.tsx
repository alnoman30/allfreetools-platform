"use client";

import { Segmented, Setting } from "@/components/image/fields";
import { Field, Panel, PercentChips, Stats, Stepper } from "@/components/money/parts";
import { Answer, ResetButton } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { splitBill, type RoundUp } from "@/lib/money/everyday";
import { check, MONEY, MONEY_OR_ZERO, PERCENT, usd, writePercent } from "@/lib/money/format";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

type Form = Record<"bill" | "percent" | "people" | "tax" | "round", string>;

const blank: Form = { bill: "", percent: "18", people: "1", tax: "", round: "none" };
const allowed = { round: ["none", "total", "each"] } as const;
const percents = [10, 15, 18, 20, 22, 25] as const;

/** The tip, the total and what each person pays. */
export function TipCalculator({ aside }: { aside: React.ReactNode }) {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const bill = check(form.bill, MONEY);
  const percent = check(form.percent, PERCENT);
  const tax = check(form.tax, MONEY_OR_ZERO);
  const people = Math.min(99, Number(form.people) || 0);
  const crowd = Math.max(1, people);
  const round = form.round as RoundUp;
  const taxProblem = tax.problem ?? (bill.value !== undefined && (tax.value ?? 0) >= bill.value ? "The tax has to be less than the bill." : undefined);
  const settings = { people: crowd, tax: taxProblem ? 0 : tax.value, round };
  const result = bill.value !== undefined && percent.value !== undefined ? splitBill({ ...settings, bill: bill.value, percent: percent.value }) : undefined;
  const [share, rest] = result?.shares ?? [];
  const example = bill.value ?? 50;

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="grid gap-4 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <Field label="Bill" unit="$" placeholder="84.50" value={form.bill} onChange={(text) => set({ bill: text })} problem={bill.problem} />
          <Stepper label="People" name="person" value={people} max={99} onChange={(value) => set({ people: String(value) })} />
        </div>
        <div className="mt-4 grid items-end gap-x-4 gap-y-3 sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div>
            <div className="mb-1 flex items-center justify-between">
              <p className="text-sm leading-5 font-medium">Tip</p>
              <div className="-mr-3">
                <ResetButton disabled={untouched} onClick={reset} />
              </div>
            </div>
            <PercentChips
              label="Tip in percent"
              values={percents}
              value={percent.value}
              onPick={(value) => set({ percent: String(value) })}
              className="grid-cols-6 max-sm:gap-1.5"
            />
          </div>
          <Field small label="Or another percentage" unit="%" placeholder="18" value={form.percent} onChange={(text) => set({ percent: text })} />
        </div>
        {percent.problem && (
          <p role="alert" className="mt-1.5 text-sm text-error">
            {percent.problem}
          </p>
        )}
        <Answer
          className="mt-5"
          title={crowd > 1 ? "Each person pays" : "Total with the tip"}
          copyText={result && usd(share.amount)}
          note={
            !result
              ? "Fill in the bill."
              : rest
                ? `${share.people === 1 ? "One person pays" : `${share.people} people pay`} that, the other${rest.people > 1 ? "s" : ""} ${usd(rest.amount)}`
                : crowd > 1
                  ? `${crowd} people, ${usd(result.total)} together`
                  : `${usd(bill.value!)} and a tip of ${usd(result.tip)}`
          }
        >
          {result ? usd(share.amount) : "–"}
        </Answer>
        <Stats
          items={[
            { name: "Tip", value: result && usd(result.tip), note: result ? `${writePercent(result.percent)} of the bill${settings.tax ? " before tax" : ""}` : undefined },
            { name: "Total", value: result && usd(result.total), note: result ? "bill and tip" : undefined },
            { name: "Tip for each person", value: result && usd(result.tip / crowd), note: result ? (crowd > 1 ? `split by ${crowd}` : "you pay it all") : undefined },
          ]}
        />
      </div>

      <div>
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="Round up">
            <Segmented<RoundUp>
              label="Round up"
              value={round}
              onChange={(next) => set({ round: next })}
              options={[
                { value: "none", label: "Off" },
                { value: "total", label: "The total" },
                { value: "each", label: "Each share" },
              ]}
              className="max-[22rem]:*:px-1 max-[22rem]:*:text-[0.8125rem]"
            />
            <p className="mt-2 text-sm text-tertiary tabular-nums">
              {round === "none"
                ? "Turns the total or each share into whole dollars."
                : result
                  ? `The difference goes to the tip, which is now ${writePercent(result.percent)}.`
                  : "The difference goes to the tip."}
            </p>
          </Setting>
          <Setting title="Tip before tax" hint={taxProblem ? undefined : "Type the tax from the bill to leave it out of the tip."}>
            <Field small label="Tax on the bill" unit="$" placeholder="0" value={form.tax} onChange={(text) => set({ tax: text })} problem={taxProblem} />
          </Setting>
          <Setting title="Share">
            <CopyLink thing="bill" hash={result && link} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 xl:gap-6">
        <Panel id="compare" title={`Tips on ${usd(example)}`} hint={bill.value === undefined ? "Type your bill above to see it here." : "Tap a percentage to use it."}>
          <ul className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
            {percents.map((value) => {
              const other = splitBill({ ...settings, bill: example, percent: value });
              const chosen = value === percent.value;
              return (
                <li key={value}>
                  <button
                    type="button"
                    aria-pressed={chosen}
                    onClick={() => set({ percent: String(value) })}
                    className={cn(
                      "w-full rounded-control border p-3.5 text-left transition-colors duration-120 sm:p-4",
                      chosen ? "border-brand-line bg-brand-tint" : "border-border hover:border-brand-line",
                    )}
                  >
                    <span className={cn("block text-h3 font-semibold tabular-nums", chosen && "text-brand-text")}>{value}%</span>
                    <span className="mt-2.5 grid gap-y-1 text-sm tabular-nums">
                      {[["Tip", other.tip] as const, ["Total", other.total] as const, ...(crowd > 1 ? [["Each", other.shares[0].amount] as const] : [])].map(([name, amount]) => (
                        <span key={name} className="flex flex-wrap justify-between gap-x-2">
                          <span className="text-muted-foreground">{name}</span>
                          <span className="ml-auto font-semibold">{usd(amount)}</span>
                        </span>
                      ))}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
        <div className="lg:hidden">{aside}</div>
      </div>
    </div>
  );
}
