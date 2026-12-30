/** Money that grows: savings with regular deposits, and a 401(k). */

export type Compounding = 1 | 4 | 12 | 365;

/** What a yearly rate makes in one month, for interest that is added n times a year. */
export const perMonth = (rate: number, times: Compounding) => (1 + rate / 100 / times) ** (times / 12) - 1;

export interface Savings {
  start: number;
  /** Money that is added every month or every year. */
  deposit: number;
  every: "month" | "year";
  /** Percent a year. */
  rate: number;
  years: number;
  compounding: Compounding;
  /** Deposits on the first day of the month or year, and not on the last. */
  early?: boolean;
}

export interface Year {
  year: number;
  /** All money that was put in so far, the first amount included. */
  paidIn: number;
  interest: number;
  balance: number;
}

export function grow({ start, deposit, every, rate, years, compounding, early }: Savings): Year[] {
  const step = perMonth(rate, compounding);
  const rows: Year[] = [];
  let balance = start;
  let paidIn = start;
  for (let month = 1; month <= years * 12; month++) {
    const due = every === "month" || (early ? month % 12 === 1 : month % 12 === 0);
    if (due) paidIn += deposit;
    balance = due && early ? (balance + deposit) * (1 + step) : balance * (1 + step) + (due ? deposit : 0);
    if (month % 12 === 0) rows.push({ year: month / 12, paidIn, interest: balance - paidIn, balance });
  }
  return rows;
}

/** The deposit that is needed to reach a goal. Zero when the first amount gets there on its own. */
export function depositFor(goal: number, savings: Omit<Savings, "deposit">) {
  const end = (deposit: number) => grow({ ...savings, deposit }).at(-1)?.balance ?? savings.start;
  // The end grows in a straight line with the deposit, so two points are enough.
  const none = end(0);
  const one = end(1);
  return none >= goal ? 0 : (goal - none) / (one - none);
}

/** What an amount in the future buys at today's prices. */
export const today = (amount: number, inflation: number, years: number) => amount / (1 + inflation / 100) ** years;

/** The limits of the IRS for one year. */
export interface Limits {
  year: number;
  /** What an employee can put in from their pay. */
  own: number;
  /** On top, from the year someone turns 50. */
  catchUp: number;
  /** Instead of that, in the years someone turns 60, 61, 62 or 63. */
  superCatchUp: number;
  /** Employee and employer together, without the catch-up. */
  total: number;
}

/** From IRS Notice 2026-66. New ones come out every November. */
export const LIMITS: Limits = { year: 2027, own: 25_500, catchUp: 8_500, superCatchUp: 11_750, total: 75_000 };

export const catchUpAt = (age: number, limits: Limits = LIMITS) => (age < 50 ? 0 : age >= 60 && age <= 63 ? limits.superCatchUp : limits.catchUp);

export interface Plan {
  age: number;
  retireAt: number;
  salary: number;
  /** Percent a year. */
  raise: number;
  balance: number;
  /** Percent of the salary. */
  own: number;
  /** The employer adds this percent of what the employee puts in ... */
  match: number;
  /** ... up to this percent of the salary. */
  matchUpTo: number;
  rate: number;
  inflation: number;
}

export interface PlanYear {
  age: number;
  salary: number;
  own: number;
  employer: number;
  /** All money so far, in three parts. */
  ownSum: number;
  employerSum: number;
  growthSum: number;
  balance: number;
  /** The percentage would be more than the IRS allows. */
  capped: boolean;
}

/** One row for every year of work. The limits rise with inflation, as they have done so far. */
export function plan401k(plan: Plan, limits: Limits = LIMITS): PlanYear[] {
  const step = (1 + plan.rate / 100) ** (1 / 12) - 1;
  const rows: PlanYear[] = [];
  let balance = plan.balance;
  let ownSum = plan.balance;
  let employerSum = 0;
  for (let year = 0; year < plan.retireAt - plan.age; year++) {
    const age = plan.age + year;
    const salary = plan.salary * (1 + plan.raise / 100) ** year;
    const prices = (1 + plan.inflation / 100) ** year;
    const wanted = (salary * plan.own) / 100;
    const most = (limits.own + catchUpAt(age, limits)) * prices;
    const own = Math.min(wanted, most);
    const matched = (Math.min(own, (salary * plan.matchUpTo) / 100) * plan.match) / 100;
    const employer = Math.min(matched, Math.max(0, (limits.total + catchUpAt(age, limits)) * prices - own));
    for (let month = 0; month < 12; month++) balance = balance * (1 + step) + (own + employer) / 12;
    ownSum += own;
    employerSum += employer;
    rows.push({ age: age + 1, salary, own, employer, ownSum, employerSum, growthSum: balance - ownSum - employerSum, balance, capped: wanted > most + 0.005 });
  }
  return rows;
}
