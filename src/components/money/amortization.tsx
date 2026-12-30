"use client";

import { Fragment, useState } from "react";
import { ChevronDown, Download, Printer } from "lucide-react";

import { Setting } from "@/components/image/fields";
import { MoneyChart, type Point } from "@/components/money/chart";
import { LoanFields, readTerm, useNextMonth, type LoanForm } from "@/components/money/loan-fields";
import { Callout, cell, cellHead, Field, MoreRows, Panel, PartsBar, Stats } from "@/components/money/parts";
import { Answer } from "@/components/time/parts";
import { Button } from "@/components/ui/button";
import { NativeSelect } from "@/components/ui/native-select";
import { CopyLink, layout } from "@/components/units/parts";
import { check, MONEY, MONEY_OR_ZERO, RATE, usd, usdWhole, writeMonths, type Limit } from "@/lib/money/format";
import { byYear, monthlyPayment, schedule, totals } from "@/lib/money/loan";
import { csv, save } from "@/lib/save-file";
import { MONTHS } from "@/lib/time/calendar";
import { printCard } from "@/lib/time/print-card";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

interface Form extends LoanForm {
  /** The first payment. Next month while they are empty. */
  month: string;
  year: string;
  extra: string;
  once: string;
  /** The number of the payment that the single amount goes with. */
  at: string;
}

const blank: Form = { amount: "", rate: "", term: "", unit: "years", month: "", year: "", extra: "", once: "", at: "" };
const allowed = { unit: ["years", "months"], month: ["", ...MONTHS.map((_, index) => String(index + 1))] } as const;
const YEAR: Limit = { min: 1950, max: 2100, whole: true, hint: "Type a year from 1950 to 2100." };
const FIRST_ROWS = 10;

/** Every payment of a loan, split into interest and principal. */
export function AmortizationCalculator({ aside }: { aside: React.ReactNode }) {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const next = useNextMonth();
  /** The years whose months are shown. */
  const [open, setOpen] = useState<readonly number[]>([]);
  const [all, setAll] = useState(false);

  const amount = check(form.amount, MONEY).value;
  const rate = check(form.rate, RATE).value;
  const months = readTerm(form).value;
  const year = check(form.year.trim(), YEAR);
  const extra = check(form.extra, MONEY_OR_ZERO);
  const once = check(form.once, MONEY_OR_ZERO);
  const at = check(form.at, { min: 1, max: months ?? 600, whole: true, hint: `Type a number from 1 to ${months ?? 600}.` });

  const start = next && { month: Number(form.month) || next.month, year: year.value ?? next.year };
  const loan = amount !== undefined && rate !== undefined && months !== undefined ? { amount, rate, months } : undefined;
  const more = { monthly: extra.value ?? 0, once: once.value ? { amount: once.value, at: at.value ?? 1 } : undefined };
  const rows = loan && schedule(loan, more);
  const sums = rows && totals(rows);
  const plain = loan && (more.monthly || more.once) ? schedule(loan) : undefined;
  const saved = plain && sums && { interest: totals(plain).interest - sums.interest, months: plain.length - rows.length };
  const years = rows ? byYear(rows, start) : [];

  const nameOf = (number: number, long = false) => {
    if (!start) return `Payment ${number}`;
    const month = start.month - 1 + number - 1;
    return `${long ? MONTHS[month % 12] : MONTHS[month % 12].slice(0, 3)} ${start.year + Math.floor(month / 12)}`;
  };

  const points: Point[] = years.map((item) => ({
    name: String(item.year),
    title: start ? String(item.year) : `Year ${item.year}`,
    values: [item.principal, item.interest],
    extra: [
      ["Paid", usdWhole(item.paid)],
      ["Balance", usdWhole(item.balance)],
    ],
  }));

  const heads = ["Payment", "Month", "Paid", "Interest", "Principal", "Balance"];
  const table = () => rows!.map((row) => [String(row.number), nameOf(row.number), row.paid, row.interest, row.principal, row.balance] as const);
  const shownYears = all ? years : years.slice(0, FIRST_ROWS);

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <LoanFields form={form} set={set} onReset={untouched ? undefined : reset} />
        <Answer
          className="mt-5"
          title="Monthly payment"
          copyText={loan && usd(monthlyPayment(loan))}
          note={loan ? `For ${writeMonths(loan.months)}${more.monthly ? `, and ${usd(more.monthly)} extra each month` : ""}` : "Fill in the amount, the rate and the term."}
        >
          {loan ? usd(monthlyPayment(loan)) : "–"}
        </Answer>
        <Stats
          items={[
            { name: "Interest in all", value: sums && usd(sums.interest) },
            { name: "You pay back", value: sums && usd(sums.paid) },
            { name: "Last payment", value: rows && nameOf(rows.length) },
          ]}
        />
        {rows && sums && (
          <PartsBar
            title="Your first payment"
            parts={[
              { name: "Principal", value: rows[0].principal },
              { name: "Interest", value: rows[0].interest },
            ]}
            write={usd}
          />
        )}
      </div>

      <div>
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="First payment">
            <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-2">
              <NativeSelect
                aria-label="Month of the first payment"
                value={form.month || String(next?.month ?? "")}
                onChange={(event) => set({ month: event.target.value })}
                className="[&_select]:pl-3 [&_select]:text-base"
              >
                {!next && <option value="">Month</option>}
                {MONTHS.map((month, index) => (
                  <option key={month} value={index + 1}>
                    {month}
                  </option>
                ))}
              </NativeSelect>
              <Field small hideLabel label="Year of the first payment" placeholder={next ? String(next.year) : "Year"} value={form.year} onChange={(text) => set({ year: text })} />
            </div>
            {year.problem && (
              <p role="alert" className="mt-1.5 text-sm text-error">
                {year.problem}
              </p>
            )}
          </Setting>
          <Setting title="Pay it off sooner">
            <div className="grid gap-3">
              <Field small label="Extra each month" unit="$" placeholder="0" value={form.extra} onChange={(text) => set({ extra: text })} problem={extra.problem} />
              <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] gap-2">
                <Field small label="Extra once" unit="$" placeholder="0" value={form.once} onChange={(text) => set({ once: text })} />
                <Field small label="With payment" placeholder="1" value={form.at} onChange={(text) => set({ at: text })} />
              </div>
              {(once.problem ?? at.problem) && (
                <p role="alert" className="-mt-1.5 text-sm text-error">
                  {once.problem ?? at.problem}
                </p>
              )}
            </div>
            {saved && (
              <Callout good title={`You save ${usd(saved.interest)}`}>
                {saved.months ? `And you are done ${writeMonths(saved.months)} sooner.` : "The last payment gets smaller."}
              </Callout>
            )}
          </Setting>
          <Setting title="Save or share">
            <div className="grid gap-3">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="outline"
                  disabled={!rows}
                  onClick={() =>
                    printCard({
                      title: "Amortization schedule",
                      facts: [
                        ["Loan", usd(loan!.amount)],
                        ["Rate", `${rate}%`],
                        ["Term", writeMonths(loan!.months)],
                        ["Monthly payment", usd(monthlyPayment(loan!))],
                      ],
                      heads,
                      rows: table().map((row) => row.map((value) => (typeof value === "number" ? usd(value) : value))),
                      sums: [
                        ["Interest in all", usd(sums!.interest)],
                        ["Paid in all", usd(sums!.paid)],
                      ],
                      numbers: true,
                    })
                  }
                >
                  <Printer strokeWidth={1.75} />
                  Print
                </Button>
                <Button
                  variant="outline"
                  disabled={!rows}
                  onClick={() =>
                    save(csv([heads, ...table().map((row) => row.map((value) => (typeof value === "number" ? value.toFixed(2) : value)))]), "amortization-schedule.csv")
                  }
                >
                  <Download strokeWidth={1.75} />
                  CSV
                </Button>
              </div>
              <CopyLink thing="loan" hash={loan && link} />
            </div>
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 xl:gap-6">
        {rows && (
          <>
            <Panel id="years" title="Principal and interest, year by year">
              <MoneyChart label="How much of each year's payments goes to principal and to interest." kind="columns" series={["Principal", "Interest"]} points={points} />
            </Panel>
            <Panel id="schedule" title="Payment schedule" hint="Open a year to see its months.">
              {/* Large amounts with cents can be wider than a phone. */}
              <div className="overflow-x-auto">
                <table className="mt-4 w-full text-[0.8125rem] sm:text-base">
                  <thead>
                    <tr>
                      <th scope="col" className={cellHead}>
                        Year
                      </th>
                      <th scope="col" className={cn(cellHead, "max-md:hidden")}>
                        Paid
                      </th>
                      <th scope="col" className={cellHead}>
                        Principal
                      </th>
                      <th scope="col" className={cellHead}>
                        Interest
                      </th>
                      <th scope="col" className={cellHead}>
                        Balance
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {shownYears.map((item) => {
                      const shown = open.includes(item.year);
                      return (
                        <Fragment key={item.year}>
                          <tr className={cn("h-12 border-t", shown && "bg-brand-tint")}>
                            <th scope="row" className={cn(cell, "font-semibold")}>
                              <button
                                type="button"
                                aria-expanded={shown}
                                onClick={() => setOpen(shown ? open.filter((other) => other !== item.year) : [...open, item.year])}
                                className="-ml-1 flex h-10 items-center gap-1.5 rounded-control pr-1 pl-1 hover:text-brand-text"
                              >
                                <ChevronDown aria-hidden className={cn("size-4 shrink-0 text-tertiary transition-transform duration-200", !shown && "-rotate-90")} />
                                {item.year}
                              </button>
                            </th>
                            <td className={cn(cell, "max-md:hidden")}>{usdWhole(item.paid)}</td>
                            <td className={cell}>{usdWhole(item.principal)}</td>
                            <td className={cell}>{usdWhole(item.interest)}</td>
                            <td className={cn(cell, "font-semibold")}>{usdWhole(item.balance)}</td>
                          </tr>
                          {shown &&
                            item.rows.map((row) => (
                              <tr key={row.number} className="h-9 border-t border-border/60 text-[0.75rem] text-muted-foreground sm:text-sm">
                                <th scope="row" className={cn(cell, "pl-1 font-normal sm:pl-7.5")}>
                                  {start ? nameOf(row.number).slice(0, 3) : row.number}
                                </th>
                                <td className={cn(cell, "max-md:hidden")}>{usd(row.paid)}</td>
                                <td className={cell}>{usd(row.principal)}</td>
                                <td className={cell}>{usd(row.interest)}</td>
                                <td className={cell}>{usd(row.balance)}</td>
                              </tr>
                            ))}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {years.length > FIRST_ROWS && (
                <MoreRows open={all} onClick={() => setAll(!all)}>
                  {all ? "Show fewer years" : `Show all ${years.length} years`}
                </MoreRows>
              )}
            </Panel>
          </>
        )}
        <div className="lg:hidden">{aside}</div>
      </div>
    </div>
  );
}
