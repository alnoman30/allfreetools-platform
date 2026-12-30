"use client";

import { Segmented, Setting } from "@/components/image/fields";
import { Field, PercentChips, Receipt, Stepper } from "@/components/money/parts";
import { Answer, Chart, ResetButton } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { fullPrice, percentOff, salePrice } from "@/lib/money/everyday";
import { check, MONEY, MONEY_OR_ZERO, usd, writePercent, type Limit } from "@/lib/money/format";
import { useForm } from "@/lib/use-form";

type Form = Record<"find" | "price" | "sale" | "percent" | "then" | "coupon" | "tax" | "count", string>;

const blank: Form = { find: "sale", price: "", sale: "", percent: "", then: "", coupon: "", tax: "", count: "1" };
const allowed = { find: ["sale", "percent", "price"] } as const;
const OFF: Limit = { max: 100, hint: "Type 0 to 100." };
const TAX: Limit = { max: 30, hint: "Type 0 to 30, such as 8.25." };
const percents = [10, 15, 20, 25, 30, 40, 50, 60, 70] as const;

/** Sale price, percent off or the price before the sale. */
export function DiscountCalculator({ aside }: { aside: React.ReactNode }) {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const price = check(form.price, MONEY);
  const sale = check(form.sale, MONEY_OR_ZERO);
  const percent = check(form.percent, OFF);
  const then = check(form.then, OFF);
  const coupon = check(form.coupon, MONEY_OR_ZERO);
  const tax = check(form.tax, TAX);
  const count = Number(form.count) || 0;

  const result =
    form.find === "sale" && price.value !== undefined && percent.value !== undefined
      ? salePrice({ price: price.value, percents: [percent.value, then.value ?? 0], coupon: coupon.value, tax: tax.value, count: Math.max(1, count) })
      : undefined;
  const off = form.find === "percent" && price.value !== undefined && sale.value !== undefined ? percentOff(price.value, sale.value) : undefined;
  const before = form.find === "price" && sale.value && percent.value !== undefined && percent.value < 100 ? fullPrice(sale.value, percent.value) : undefined;

  const afterFirst = result && salePrice({ price: price.value!, percents: [percent.value!], count: Math.max(1, count) }).sale;
  const afterSecond = result && salePrice({ price: price.value!, percents: [percent.value!, then.value ?? 0], count: Math.max(1, count) }).sale;
  const minus = (value: number) => (value ? `−${usd(value)}` : usd(0));

  const table = price.value ?? 100;
  const again = <ResetButton disabled={untouched} onClick={reset} />;

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <Segmented
          label="What to work out"
          value={form.find}
          onChange={(find) => set({ find })}
          options={[
            { value: "sale", label: "Sale price" },
            { value: "percent", label: "Percent off" },
            { value: "price", label: "Price before" },
          ]}
          className="mb-5 max-[22rem]:*:px-1 max-[22rem]:*:text-[0.8125rem]"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {form.find !== "price" && (
            <Field
              label={form.find === "sale" && count > 1 ? "Price for one" : "Price before the sale"}
              unit="$"
              placeholder="80"
              value={form.price}
              onChange={(text) => set({ price: text })}
              problem={price.problem}
            />
          )}
          {form.find !== "sale" && <Field label="Sale price" unit="$" placeholder="60" value={form.sale} onChange={(text) => set({ sale: text })} problem={sale.problem} />}
          {form.find !== "percent" && (
            <Field label="Discount" unit="% off" placeholder="25" value={form.percent} onChange={(text) => set({ percent: text })} problem={percent.problem} />
          )}
        </div>
        <div className="mt-4">
          {form.find === "percent" ? (
            <div className="-mr-3 flex justify-end">{again}</div>
          ) : (
            <PercentChips label="Common discounts" values={percents} value={percent.value} onPick={(value) => set({ percent: String(value) })} end={again} />
          )}
        </div>
        {form.find === "sale" && (
          <Answer
            className="mt-4"
            title="You pay"
            copyText={result && usd(result.total)}
            note={result ? (result.saved ? `You save ${usd(result.saved)} (${writePercent(result.percent)})` : "Nothing off") : "Fill in the price and the discount."}
          >
            {result ? usd(result.total) : "–"}
          </Answer>
        )}
        {form.find === "percent" && (
          <Answer
            className="mt-4"
            title={off !== undefined && off < 0 ? "The price went up by" : "Discount"}
            copyText={off === undefined ? undefined : writePercent(Math.abs(off))}
            note={
              off === undefined ? "Fill in both prices." : off < 0 ? `It costs ${usd(sale.value! - price.value!)} more than before` : `You save ${usd(price.value! - sale.value!)}`
            }
          >
            {off === undefined ? "–" : off < 0 ? writePercent(-off) : `${writePercent(off)} off`}
          </Answer>
        )}
        {form.find === "price" && (
          <Answer
            className="mt-4"
            title="Price before the sale"
            copyText={before === undefined ? undefined : usd(before)}
            problem={percent.value === 100 ? "Free things have no price to go back from." : undefined}
            note={before === undefined ? "Fill in the sale price and the discount." : `You save ${usd(before - sale.value!)}`}
          >
            {before === undefined ? "–" : usd(before)}
          </Answer>
        )}
        {result && (
          <Receipt
            lines={[
              [count > 1 ? `${count} × ${usd(price.value!)}` : "Price", usd(result.full)],
              [`${writePercent(percent.value!)} off`, minus(result.full - afterFirst!)],
              ...(then.value ? ([[`Then ${writePercent(then.value)} off`, minus(afterFirst! - afterSecond!)]] as const) : []),
              ...(coupon.value ? ([["Coupon", minus(afterSecond! - result.sale)]] as const) : []),
              ...(tax.value ? ([[`Sales tax, ${tax.value}%`, usd(result.taxes)]] as const) : []),
            ]}
            total={["You pay", usd(result.total)]}
          />
        )}
      </div>

      <div>
        <div className="rounded-panel border border-input bg-card p-5">
          {form.find === "sale" ? (
            <Setting title="More to take off" hint="They count one after the other: first the discount, then this one, then the coupon.">
              <div className="grid grid-cols-2 gap-2">
                <Field small label="Another discount" unit="%" placeholder="0" value={form.then} onChange={(text) => set({ then: text })} problem={then.problem} />
                <Field small label="Coupon" unit="$" placeholder="0" value={form.coupon} onChange={(text) => set({ coupon: text })} problem={coupon.problem && "Type an amount."} />
              </div>
            </Setting>
          ) : null}
          {form.find === "sale" && (
            <Setting title="At the register">
              <div className="grid grid-cols-2 gap-2">
                <Field small label="Sales tax" unit="%" placeholder="0" value={form.tax} onChange={(text) => set({ tax: text })} problem={tax.problem && "Type 0 to 30."} />
                <Stepper small label="How many" name="item" value={count} max={999} onChange={(value) => set({ count: String(value) })} />
              </div>
            </Setting>
          )}
          <Setting title="Share">
            <CopyLink thing="price" hash={result || off !== undefined || before !== undefined ? link : undefined} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 xl:gap-6">
        <Chart
          id="all"
          title={`Every discount on ${usd(table)}`}
          hint={price.value === undefined ? "Type a price above to see it here." : "What is left to pay, before tax."}
          heads={["Discount", "Sale price"]}
          rows={Array.from({ length: 18 }, (_, index) => (index + 1) * 5).map((value) => [`${value}%`, usd(salePrice({ price: table, percents: [value] }).sale)] as const)}
          columns="sm:columns-3"
        />
        <div className="lg:hidden">{aside}</div>
      </div>
    </div>
  );
}
