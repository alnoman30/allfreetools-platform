"use client";

import { Segmented } from "@/components/image/fields";
import { Examples, Field } from "@/components/money/parts";
import { check, MONEY, RATE, writeAmount, type Limit, type Read } from "@/lib/money/format";
import { useToday } from "@/lib/use-now";

/** The fields that a loan always has. Their names are also the names in a shared link. */
export interface LoanForm extends Record<string, string> {
  amount: string;
  rate: string;
  term: string;
  unit: "years" | "months";
}

export const units = [
  { value: "years", label: "Years" },
  { value: "months", label: "Months" },
] as const;

const YEARS: Limit = { min: 1 / 12, max: 50, hint: "Type 1 to 50 years, such as 5 or 2.5." };
const MONTHS: Limit = { min: 1, max: 600, whole: true, hint: "Type 1 to 600 months." };

/** The number of monthly payments. */
export function readTerm({ term, unit }: Pick<LoanForm, "term" | "unit">): Read {
  const { value, problem } = check(term, unit === "years" ? YEARS : MONTHS);
  return { problem, value: value === undefined ? undefined : unit === "years" ? Math.max(1, Math.round(value * 12)) : value };
}

const examples = [
  { name: "Personal", amount: 10_000, rate: "12", term: "3", detail: "$10,000" },
  { name: "Car", amount: 30_000, rate: "7", term: "5", detail: "$30,000" },
  { name: "Home", amount: 350_000, rate: "6.5", term: "30", detail: "$350,000" },
];

/** Amount, rate and term, with three examples to start from. */
export function LoanFields<T extends LoanForm>({
  form,
  set,
  onReset,
  amountLabel = "Loan amount",
  withExamples = true,
}: {
  form: T;
  set: (change: Partial<T>) => void;
  onReset?: () => void;
  amountLabel?: string;
  withExamples?: boolean;
}) {
  const change = (next: Partial<LoanForm>) => set(next as Partial<T>);
  const amount = check(form.amount, MONEY);
  const term = readTerm(form);
  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.95fr)_minmax(0,1.25fr)]">
        <Field
          label={amountLabel}
          unit="$"
          placeholder={withExamples ? "25,000" : "500"}
          value={form.amount}
          onChange={(text) => change({ amount: text })}
          problem={amount.problem}
          className="sm:max-xl:col-span-2"
        />
        <Field label="Interest rate" unit="% a year" placeholder="6.5" value={form.rate} onChange={(rate) => change({ rate })} problem={check(form.rate, RATE).problem} />
        <Field
          label="Loan term"
          placeholder={form.unit === "years" ? "5" : "60"}
          value={form.term}
          onChange={(text) => change({ term: text })}
          problem={term.problem}
          after={
            <Segmented
              label="Term in years or months"
              value={form.unit}
              onChange={(unit) =>
                change({ unit, term: term.value === undefined ? form.term : unit === "months" ? String(term.value) : String(Math.round((term.value / 12) * 100) / 100) })
              }
              options={units}
              className="mr-2 w-36 shrink-0 *:px-0"
            />
          }
        />
      </div>
      <Examples
        label="Examples"
        items={
          withExamples
            ? examples.map((item) => ({
                name: item.name,
                detail: item.detail,
                chosen: amount.value === item.amount && form.rate === item.rate && form.term === item.term && form.unit === "years",
                onPick: () => change({ amount: writeAmount(item.amount), rate: item.rate, term: item.term, unit: "years" }),
              }))
            : []
        }
        onReset={onReset}
      />
    </>
  );
}

/** The month of the first payment, when nothing else is said: the next one. Undefined on the server. */
export function useNextMonth() {
  const today = useToday();
  return today && (today.month === 12 ? { year: today.year + 1, month: 1 } : { year: today.year, month: today.month + 1 });
}
