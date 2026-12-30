/** Loans that are paid back in equal monthly payments, to the cent as a bank does it. */

export interface Loan {
  amount: number;
  /** Percent a year. */
  rate: number;
  months: number;
}

export interface Extra {
  /** On top of every payment. */
  monthly?: number;
  /** Once, together with the payment of this number. */
  once?: { amount: number; at: number };
}

export interface Payment {
  number: number;
  /** Everything that is paid in this month, extra money included. */
  paid: number;
  interest: number;
  principal: number;
  /** The part of `principal` that was not asked for. */
  extra: number;
  balance: number;
}

export const cents = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

/** The payment before it is rounded to cents. */
export function exactPayment({ amount, rate, months }: Loan) {
  const monthly = rate / 1200;
  return monthly === 0 ? amount / months : (amount * monthly) / (1 - (1 + monthly) ** -months);
}

export const monthlyPayment = (loan: Loan) => cents(exactPayment(loan));

/** What can be borrowed for a payment that is given. */
export function borrowable({ payment, rate, months }: { payment: number; rate: number; months: number }) {
  const monthly = rate / 1200;
  return cents(monthly === 0 ? payment * months : (payment * (1 - (1 + monthly) ** -months)) / monthly);
}

/** Every payment until nothing is left. The last one is what remains, so it can differ by a few cents. */
export function schedule(loan: Loan, { monthly = 0, once }: Extra = {}): Payment[] {
  const payment = monthlyPayment(loan);
  const rows: Payment[] = [];
  let balance = cents(loan.amount);
  for (let number = 1; balance > 0 && number <= loan.months; number++) {
    const interest = cents((balance * loan.rate) / 1200);
    const last = number === loan.months || payment >= balance + interest;
    const due = last ? balance : cents(payment - interest);
    const extra = Math.min(cents(balance - due), cents(monthly + (once?.at === number ? once.amount : 0)));
    const principal = cents(due + extra);
    balance = cents(balance - principal);
    rows.push({ number, paid: cents(principal + interest), interest, principal, extra, balance });
  }
  return rows;
}

export interface Totals {
  paid: number;
  interest: number;
  principal: number;
  extra: number;
}

export const totals = (rows: readonly Payment[]): Totals =>
  rows.reduce<Totals>(
    (sum, row) => ({
      paid: cents(sum.paid + row.paid),
      interest: cents(sum.interest + row.interest),
      principal: cents(sum.principal + row.principal),
      extra: cents(sum.extra + row.extra),
    }),
    { paid: 0, interest: 0, principal: 0, extra: 0 },
  );

export interface YearOfPayments extends Totals {
  /** The calendar year, or the year of the loan when no start is given. */
  year: number;
  rows: readonly Payment[];
  balance: number;
}

/** Puts the payments into years. `start` is the month of the first payment: 1 for January. */
export function byYear(rows: readonly Payment[], start?: { year: number; month: number }): YearOfPayments[] {
  const years = new Map<number, Payment[]>();
  for (const row of rows) {
    const year = start ? start.year + Math.floor((start.month - 2 + row.number) / 12) : Math.ceil(row.number / 12);
    years.set(year, [...(years.get(year) ?? []), row]);
  }
  return [...years].map(([year, list]) => ({ year, rows: list, ...totals(list), balance: list[list.length - 1].balance }));
}
