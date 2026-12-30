"use client";

import { Segmented, Setting } from "@/components/image/fields";
import { MoneyChart, type Point } from "@/components/money/chart";
import { LoanFields, readTerm, useNextMonth, type LoanForm } from "@/components/money/loan-fields";
import { Callout, cell, cellHead, Field, Panel, PartsBar, Stats } from "@/components/money/parts";
import { Answer } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { check, MONEY, MONEY_OR_ZERO, RATE, usd, usdWhole, writeAmount, writeMonths } from "@/lib/money/format";
import { borrowable, monthlyPayment, schedule, totals, type Payment } from "@/lib/money/loan";
import { MONTHS } from "@/lib/time/calendar";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

interface Form extends LoanForm {
  find: "payment" | "amount";
  extra: string;
}

const blank: Form = { find: "payment", amount: "", rate: "", term: "", unit: "years", extra: "" };
const allowed = { find: ["payment", "amount"], unit: ["years", "months"] } as const;
/** Terms that banks offer, in months. */
const usual = [12, 24, 36, 48, 60, 72, 84, 120, 180, 240, 300, 360, 480];

/** The chosen term with shorter and longer ones around it. */
function termsAround(months: number) {
  const all = [...new Set([...usual, months])].sort((a, b) => a - b);
  const start = Math.max(0, Math.min(all.indexOf(months) - 2, all.length - 6));
  return all.slice(start, start + 6);
}

const balanceAt = (rows: readonly Payment[], month: number, amount: number) => (month === 0 ? amount : (rows[month - 1]?.balance ?? 0));

/** The monthly payment for a loan, or the loan for a monthly payment. */
export function LoanCalculator({ aside }: { aside: React.ReactNode }) {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const next = useNextMonth();
  const borrowing = form.find === "amount";
  const typed = check(form.amount, MONEY).value;
  const rate = check(form.rate, RATE).value;
  const months = readTerm(form).value;
  const extraField = check(form.extra, MONEY_OR_ZERO);
  const extra = extraField.value ?? 0;

  const known = typed !== undefined && rate !== undefined && months !== undefined;
  const amount = known ? (borrowing ? borrowable({ payment: typed, rate, months }) : typed) : undefined;
  const loan = known && amount !== undefined ? { amount, rate, months } : undefined;
  const payment = loan && monthlyPayment(loan);
  const plan = loan && schedule(loan);
  const sums = plan && totals(plan);
  const faster = loan && extra > 0 ? schedule(loan, { monthly: extra }) : undefined;
  const saved = sums && faster && { interest: sums.interest - totals(faster).interest, months: plan.length - faster.length };
  const real = faster ?? plan;
  const paid = real && totals(real);

  function monthName(number: number) {
    if (!next) return undefined;
    const month = next.month - 1 + number - 1;
    return `${MONTHS[month % 12].slice(0, 3)} ${next.year + Math.floor(month / 12)}`;
  }

  const inYears = months !== undefined && months > 24;
  const points: Point[] =
    loan && plan
      ? Array.from({ length: loan.months + 1 }, (_, month) => ({
          name: month === 0 ? "Start" : !inYears ? `${month} mo` : month % 12 ? undefined : `${month / 12} yr`,
          title: month ? `After ${writeMonths(month)}` : "At the start",
          values: faster ? [balanceAt(faster, month, loan.amount), balanceAt(plan, month, loan.amount)] : [balanceAt(plan, month, loan.amount)],
        }))
      : [];

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <Segmented
          label="What to work out"
          value={form.find}
          onChange={(find) => set({ find, amount: loan && payment ? writeAmount(find === "amount" ? payment : loan.amount) : "" })}
          options={[
            { value: "payment", label: "Monthly payment" },
            { value: "amount", label: "What I can borrow" },
          ]}
          className="mb-5 max-[22rem]:*:px-1 max-[22rem]:*:text-[0.8125rem]"
        />
        <LoanFields form={form} set={set} onReset={untouched ? undefined : reset} amountLabel={borrowing ? "Payment each month" : "Loan amount"} withExamples={!borrowing} />
        <Answer
          className="mt-5"
          title={borrowing ? "You can borrow" : "Monthly payment"}
          copyText={loan && usd(borrowing ? loan.amount : payment!)}
          note={
            loan
              ? `${months} payment${months === 1 ? "" : "s"}${borrowing ? ` of ${usd(payment!)}` : ""}, ${writeMonths(months!)} in all`
              : borrowing
                ? "Fill in the payment, the rate and the term."
                : "Fill in the amount, the rate and the term."
          }
        >
          {loan ? usd(borrowing ? loan.amount : payment!) : "–"}
        </Answer>
        <Stats
          items={[
            { name: "Interest in all", value: paid && usd(paid.interest), note: paid && loan ? `${usd(paid.interest / loan.amount)} for every dollar` : undefined },
            { name: "You pay back", value: paid && usd(paid.paid), note: paid ? "loan and interest" : undefined },
            { name: "Last payment", value: real && (monthName(real.length) ?? writeMonths(real.length)), note: real ? "if you start next month" : undefined },
          ]}
        />
        {paid && loan && (
          <PartsBar
            title="What your payments go to"
            parts={[
              { name: "The loan", value: loan.amount },
              { name: "Interest", value: paid.interest },
            ]}
            write={usdWhole}
          />
        )}
      </div>

      <div>
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="Pay a little more">
            <Field small label="Extra each month" unit="$" placeholder="0" value={form.extra} onChange={(text) => set({ extra: text })} problem={extraField.problem} />
            {saved ? (
              <Callout good title={`You save ${usd(saved.interest)}`}>
                {saved.months ? `And you are done ${writeMonths(saved.months)} sooner.` : "The last payment gets smaller."}
              </Callout>
            ) : (
              <p className="mt-2 text-sm text-tertiary">It goes straight to what you owe, so every later month costs less interest.</p>
            )}
          </Setting>
          <Setting title="Share">
            <CopyLink thing="loan" hash={loan && link} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 xl:gap-6">
        {loan && plan && (
          <div className="grid min-w-0 gap-5 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] xl:gap-6">
            <Panel id="balance" title="What you still owe">
              <MoneyChart label="What is left of the loan over time." kind="lines" series={faster ? ["With extra payments", "Without them"] : ["Left to pay"]} points={points} />
            </Panel>
            <Panel id="terms" title="A shorter or a longer term" hint="Longer means less each month and more in the end. Tap a term to use it.">
              <div className="overflow-x-auto">
                <table className="mt-4 w-full text-sm sm:text-base">
                  <thead>
                    <tr>
                      {["Term", "Each month", "Interest in all"].map((head) => (
                        <th key={head} scope="col" className={cellHead}>
                          {head}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {termsAround(loan.months).map((term) => {
                      const other = { ...loan, months: term };
                      const chosen = term === loan.months;
                      return (
                        <tr key={term} className={cn("h-12 border-t", chosen && "bg-brand-tint")}>
                          <th scope="row" className={cn(cell, "font-medium")}>
                            <button
                              type="button"
                              aria-pressed={chosen}
                              onClick={() => {
                                // In years when it is a full number of them, and otherwise in months.
                                const full = term % 12 === 0;
                                set({
                                  term: String(full ? term / 12 : term),
                                  unit: full ? "years" : "months",
                                  ...(borrowing && { find: "payment", amount: writeAmount(loan.amount) }),
                                });
                              }}
                              className="-ml-1 flex h-10 items-center gap-2.5 rounded-control px-1 text-left hover:text-brand-text"
                            >
                              <span
                                aria-hidden
                                className={cn("grid size-4.5 shrink-0 place-items-center rounded-full border bg-background", chosen ? "border-brand-line" : "border-tertiary/70")}
                              >
                                {chosen && <span className="size-2 rounded-full bg-primary" />}
                              </span>
                              {writeMonths(term)}
                            </button>
                          </th>
                          <td className={cn(cell, "font-semibold")}>{usd(monthlyPayment(other))}</td>
                          <td className={cell}>{usd(totals(schedule(other)).interest)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
        )}
        <div className="lg:hidden">{aside}</div>
      </div>
    </div>
  );
}
