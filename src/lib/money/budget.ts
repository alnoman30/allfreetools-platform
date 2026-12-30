import { aMonth, type Pace } from "./everyday";

export const GROUPS = ["income", "needs", "wants", "savings"] as const;
export type Group = (typeof GROUPS)[number];

export interface Line {
  id: number;
  name: string;
  amount: string;
  pace: Pace;
}

export type Rule = "50-30-20" | "60-20-20" | "70-20-10";
/** Needs, wants and savings, in percent of the income. */
export const RULES: Record<Rule, readonly [number, number, number]> = { "50-30-20": [50, 30, 20], "60-20-20": [60, 20, 20], "70-20-10": [70, 20, 10] };

export interface Budget {
  lines: Record<Group, readonly Line[]>;
  per: "month" | "year";
  rule: Rule;
}

const start: Record<Group, readonly string[]> = {
  income: ["Paycheck", "Other income"],
  needs: ["Rent or mortgage", "Utilities", "Groceries", "Transport", "Insurance"],
  wants: ["Eating out", "Subscriptions", "Fun"],
  savings: ["Savings", "Extra debt payments"],
};

let nextId = 0;
export const blankBudget: Budget = {
  lines: Object.fromEntries(GROUPS.map((group) => [group, start[group].map((name) => ({ id: nextId++, name, amount: "", pace: "month" }))])) as unknown as Budget["lines"],
  per: "month",
  rule: "50-30-20",
};

const PACES: readonly string[] = ["week", "twoWeeks", "month", "year"] satisfies Pace[];

/** Reads what the browser kept. What does not fit falls back to an empty budget. */
export function readBudget(text: string | null): Budget {
  try {
    const kept = JSON.parse(text ?? "") as Budget;
    const good = (line: Line) => typeof line?.id === "number" && typeof line.name === "string" && typeof line.amount === "string" && PACES.includes(line.pace);
    if (!GROUPS.every((group) => Array.isArray(kept.lines?.[group]) && kept.lines[group].length <= 100 && kept.lines[group].every(good))) return blankBudget;
    return { lines: kept.lines, per: kept.per === "year" ? "year" : "month", rule: kept.rule in RULES ? kept.rule : "50-30-20" };
  } catch {
    return blankBudget;
  }
}

/** A line in a month or in a year. */
export const inPeriod = (amount: number, pace: Pace, per: Budget["per"]) => aMonth(amount, pace) * (per === "year" ? 12 : 1);
