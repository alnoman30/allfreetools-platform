"use client";

import { Plus, X } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { cell, cellHead, Examples, Field, Panel, Stats } from "@/components/money/parts";
import { Answer } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { costOf, cpmOf, impressionsOf, spread, writeCount, writePrice, writeShort } from "@/lib/marketing/cpm";
import { check, MONEY, usd, writePercent, type Limit } from "@/lib/money/format";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

const MOST = 5;
const places = [1, 2, 3, 4, 5] as const;
type Place = (typeof places)[number];
type Form = Record<"find" | "cost" | "cpm" | "views" | "clicks" | "sales" | "seen" | "offers" | `name${Place}` | `cost${Place}` | `views${Place}` | `clicks${Place}`, string>;

const blank: Form = {
  ...{ find: "cpm", cost: "", cpm: "", views: "", clicks: "", sales: "", seen: "", offers: "2" },
  ...(Object.fromEntries(places.flatMap((place) => ["name", "cost", "views", "clicks"].map((field) => [`${field}${place}`, ""]))) as Record<`${"name" | "cost" | "views" | "clicks"}${Place}`, string>),
};
const allowed = { find: ["cpm", "cost", "views"], offers: ["2", "3", "4", "5"] } as const;

const PRICE: Limit = { min: 0.01, max: 100_000, hint: "Type an amount above 0, such as 7.50." };
const COUNT: Limit = { min: 1, max: 1e12, hint: "Type a whole number, such as 50,000 or 50k.", whole: true };
const SHARE: Limit = { min: 1, max: 100, hint: "Type 1 to 100." };

const examples: readonly (Pick<Form, "cost" | "views" | "clicks" | "sales"> & { name: string })[] = [
  { name: "Social ad", cost: "200", views: "25,000", clicks: "300", sales: "9" },
  { name: "Newsletter", cost: "450", views: "18,000", clicks: "540", sales: "27" },
  { name: "Podcast", cost: "750", views: "30,000", clicks: "", sales: "" },
];

/** CPM, cost or impressions: two of them give the third. */
export function CpmCalculator() {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const given = { cost: check(form.cost, MONEY), cpm: check(form.cpm, PRICE), views: check(form.views, COUNT) };
  const clicks = check(form.clicks, COUNT);
  const sales = check(form.sales, COUNT);
  const seen = check(form.seen, SHARE);
  const { find } = form;

  const cost = find === "cost" ? (given.cpm.value && given.views.value ? costOf(given.cpm.value, given.views.value) : undefined) : given.cost.value;
  const views = find === "views" ? (given.cost.value && given.cpm.value ? impressionsOf(given.cost.value, given.cpm.value) : undefined) : given.views.value;
  const cpm = find === "cpm" ? (given.cost.value && given.views.value ? cpmOf(given.cost.value, given.views.value) : undefined) : given.cpm.value;
  const ready = cost !== undefined && views !== undefined && cpm !== undefined;
  const tooMany = clicks.value !== undefined && views !== undefined && clicks.value > views ? "More clicks than impressions." : undefined;
  const clicked = tooMany ? undefined : clicks.value;
  const rate = ready && clicked ? (clicked / views) * 100 : undefined;

  const more = [
    ...(clicks.value ? [{ name: "Click rate (CTR)", value: rate === undefined ? undefined : `${rate >= 0.1 ? writePercent(Math.round(rate * 100) / 100) : `${rate.toPrecision(2)}%`}`, note: rate && rate < 100 ? `1 in ${writeCount(100 / rate)} impressions` : undefined }] : []),
    ...(clicks.value ? [{ name: "Cost per click (CPC)", value: ready && clicked ? writePrice(cost / clicked) : undefined }] : []),
    ...(sales.value ? [{ name: "Cost per customer", value: ready ? writePrice(cost / sales.value) : undefined, note: clicked && sales.value <= clicked ? `${writePercent((sales.value / clicked) * 100)} of the clicks` : undefined }] : []),
    ...(seen.value ? [{ name: "Viewable CPM", value: ready ? writePrice(cpm / (seen.value / 100)) : undefined, note: `For 1,000 that were really on screen` }] : []),
  ];

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <Segmented
          label="What to work out"
          value={find}
          onChange={(next) => set({ find: next })}
          options={[
            { value: "cpm", label: "CPM" },
            { value: "cost", label: "Cost" },
            { value: "views", label: "Impressions" },
          ]}
          className="mb-5"
        />
        <div className="grid gap-4 sm:grid-cols-2">
          {find !== "cost" && <Field label="What the ads cost" unit="$" placeholder="500" value={form.cost} onChange={(cost) => set({ cost })} problem={given.cost.problem} />}
          {find !== "cpm" && <Field label="CPM" unit="$" placeholder="7.50" value={form.cpm} onChange={(text) => set({ cpm: text })} problem={given.cpm.problem} />}
          {find !== "views" && <Field label="Impressions" unit="times shown" placeholder="100,000" value={form.views} onChange={(text) => set({ views: text })} problem={given.views.problem} />}
        </div>
        <Examples
          label="Examples"
          items={examples.map(({ name, ...example }) => ({
            name,
            chosen: find === "cpm" && Object.entries(example).every(([field, value]) => form[field as keyof Form] === value),
            onPick: () => set({ ...example, find: "cpm", cpm: "", seen: "" }),
          }))}
          onReset={untouched ? undefined : reset}
        />
        {find === "cpm" && (
          <Answer className="mt-4" title="CPM" copyText={cpm === undefined ? undefined : writePrice(cpm)} note={cpm === undefined ? "Fill in the cost and the impressions." : "for every 1,000 times your ad is shown"}>
            {cpm === undefined ? "–" : writePrice(cpm)}
          </Answer>
        )}
        {find === "cost" && (
          <Answer className="mt-4" title="Cost" copyText={cost === undefined ? undefined : usd(cost)} note={cost === undefined ? "Fill in the CPM and the impressions." : `for ${writeCount(views!)} impressions`}>
            {cost === undefined ? "–" : usd(cost)}
          </Answer>
        )}
        {find === "views" && (
          <Answer className="mt-4" title="Impressions" copyText={views === undefined ? undefined : writeCount(views)} note={views === undefined ? "Fill in the cost and the CPM." : `for ${usd(cost!)}`}>
            {views === undefined ? "–" : writeCount(views)}
          </Answer>
        )}
        {more.length > 0 && <Stats items={more} />}
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="What came of it" hint="Leave it empty if you only need the CPM.">
          <div className="grid gap-3">
            <div className="grid grid-cols-2 gap-2">
              <Field small label="Clicks" placeholder="1,200" value={form.clicks} onChange={(text) => set({ clicks: text })} problem={(clicks.problem && "Type a whole number.") ?? tooMany} />
              <Field small label="Customers" placeholder="48" value={form.sales} onChange={(text) => set({ sales: text })} problem={sales.problem && "Type a whole number."} />
            </div>
            <Field small label="Share that could be seen" unit="%" placeholder="70" value={form.seen} onChange={(text) => set({ seen: text })} problem={seen.problem} />
          </div>
        </Setting>
        <Setting title="Share">
          <CopyLink thing="plan" hash={untouched ? undefined : link} />
        </Setting>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 xl:gap-6">
        <Thousand cpm={cpm} clicks={rate === undefined ? undefined : Math.round(rate * 10)} few={rate !== undefined && rate < 0.05} />
        <Offers form={form} set={set} />
        <CostTable own={cpm} />
      </div>
    </div>
  );
}

/** What a CPM stands for: 1,000 dots, and the clicked ones in color. */
function Thousand({ cpm, clicks, few }: { cpm?: number; clicks?: number; few: boolean }) {
  const hint =
    clicks === undefined
      ? "Each dot is your ad on somebody’s screen, once. Type in your clicks to see them here."
      : few
        ? "Each dot is your ad on somebody’s screen, once. Fewer than 1 in 1,000 was clicked."
        : `Each dot is your ad on somebody’s screen, once. ${clicks === 1 ? "The large one was" : `The ${writeCount(clicks)} large ones were`} clicked.`;
  return (
    <Panel id="thousand" title={cpm === undefined ? "1,000 impressions" : `${writePrice(cpm)} buys these 1,000 impressions`} hint={hint}>
      <Dots columns={100} clicks={clicks ?? 0} className="max-md:hidden" />
      <Dots columns={40} clicks={clicks ?? 0} className="md:hidden" />
    </Panel>
  );
}

function Dots({ columns, clicks, className }: { columns: number; clicks: number; className: string }) {
  const rows = 1000 / columns;
  return (
    <svg aria-hidden viewBox={`0 0 ${columns} ${rows}`} className={cn("mt-5 block w-full", className)}>
      <defs>
        <pattern id={`dots-${columns}`} width="1" height="1" patternUnits="userSpaceOnUse">
          <circle cx="0.5" cy="0.5" r="0.28" className="fill-input" />
        </pattern>
      </defs>
      <rect width={columns} height={rows} fill={`url(#dots-${columns})`} />
      {spread(Math.min(1000, clicks)).map((place) => (
        <circle key={place} cx={(place % columns) + 0.5} cy={Math.floor(place / columns) + 0.5} r="0.42" className="fill-brand" />
      ))}
    </svg>
  );
}

const offerNames = ["Offer A", "Offer B", "Offer C", "Offer D", "Offer E"] as const;

/** Offers next to each other. The cheapest views and the cheapest clicks are marked, because they are often not the same one. */
function Offers({ form, set }: { form: Form; set: (change: Partial<Form>) => void }) {
  const count = Number(form.offers) || 2;
  const offers = places.slice(0, count).map((place) => {
    const cost = check(form[`cost${place}`], MONEY);
    const views = check(form[`views${place}`], COUNT);
    const clicks = check(form[`clicks${place}`], COUNT);
    return { place, cost, views, clicks, cpm: cost.value && views.value ? cpmOf(cost.value, views.value) : undefined, cpc: cost.value && clicks.value ? cost.value / clicks.value : undefined };
  });
  const lowest = (values: readonly (number | undefined)[]) => {
    const known = values.filter((value) => value !== undefined);
    return known.length > 1 ? Math.min(...known) : undefined;
  };
  const cheap = { cpm: lowest(offers.map((offer) => offer.cpm)), cpc: lowest(offers.map((offer) => offer.cpc)) };

  function remove(place: Place) {
    const change: Partial<Form> = { offers: String(Math.max(2, count - 1)) };
    // The ones behind it move up.
    for (let to = place; to <= MOST; to++) for (const field of ["name", "cost", "views", "clicks"] as const) change[`${field}${to as Place}`] = to < MOST ? form[`${field}${(to + 1) as Place}`] : "";
    set(change);
  }

  const columns = "md:grid-cols-[minmax(7rem,1.2fr)_repeat(3,minmax(0,1fr))_6.5rem_6.5rem_2.25rem]";
  return (
    <Panel id="offers" title="Compare offers" hint="A higher CPM can still be the better deal when more people click.">
      <div className="mt-4">
        <div aria-hidden className={cn("hidden gap-3 border-b pb-2 text-sm text-muted-foreground md:grid", columns)}>
          <span>Name</span>
          <span>Cost</span>
          <span>Impressions</span>
          <span>Clicks</span>
          <span className="text-right">CPM</span>
          <span className="text-right">CPC</span>
        </div>
        <ul>
          {offers.map(({ place, cost, views, clicks, cpm, cpc }, index) => {
            const name = form[`name${place}`].trim() || offerNames[index];
            return (
              <li key={place} className={cn("grid grid-cols-3 items-start gap-x-2 gap-y-3 border-b py-4 last:border-b-0 md:items-center md:gap-3 md:py-3", columns)}>
                <input
                  aria-label={`Name of offer ${index + 1}`}
                  value={form[`name${place}`]}
                  placeholder={offerNames[index]}
                  maxLength={24}
                  onChange={(event) => set({ [`name${place}`]: event.target.value })}
                  className="h-11 min-w-0 rounded-control border border-transparent bg-transparent pr-2 font-medium transition-colors duration-120 placeholder:text-foreground hover:border-input focus:border-input focus:pl-3 focus-visible:outline-none max-md:col-span-2 md:hover:pl-3"
                />
                {(
                  [
                    ["cost", "Cost", "$", cost.problem],
                    ["views", "Impressions", undefined, views.problem],
                    ["clicks", "Clicks", undefined, clicks.problem],
                  ] as const
                ).map(([field, label, unit, problem]) => (
                  <Field
                    key={field}
                    small
                    label={label}
                    unit={unit}
                    value={form[`${field}${place}`]}
                    onChange={(text) => set({ [`${field}${place}`]: text })}
                    problem={problem && (field === "cost" ? "Type an amount." : "Type a whole number.")}
                    className={cn("max-md:row-start-2 md:[&>label]:sr-only")}
                  />
                ))}
                <Price name="CPM" of={name} value={cpm} cheapest={cpm !== undefined && cpm === cheap.cpm} />
                <Price name="CPC" of={name} value={cpc} cheapest={cpc !== undefined && cpc === cheap.cpc} />
                <button
                  type="button"
                  aria-label={`Remove ${name}`}
                  onClick={() => remove(place)}
                  className="grid size-9 place-items-center justify-self-end rounded-control text-muted-foreground transition-colors duration-120 hover:bg-error-soft hover:text-error max-md:col-start-3 max-md:row-start-1 max-md:mt-1"
                >
                  <X aria-hidden className="size-4.5" strokeWidth={1.75} />
                </button>
              </li>
            );
          })}
        </ul>
        {count < MOST && (
          <button type="button" onClick={() => set({ offers: String(count + 1) })} className="mt-1 -ml-2.5 flex h-10 items-center gap-2 rounded-control px-2.5 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint">
            <Plus aria-hidden className="size-4.5" strokeWidth={1.75} />
            Add an offer
          </button>
        )}
      </div>
    </Panel>
  );
}

function Price({ name, of, value, cheapest }: { name: string; of: string; value?: number; cheapest: boolean }) {
  return (
    <p className={cn("min-w-0 rounded-chip px-2 py-1.5 tabular-nums max-md:-ml-2 md:text-right", cheapest && "bg-success-soft max-md:ml-0")}>
      <span className="text-sm text-muted-foreground md:sr-only">{name} </span>
      <span className="sr-only">of {of}: </span>
      <span className="font-semibold">{value === undefined ? "–" : writePrice(value)}</span>
      {cheapest && <span className="block text-xs leading-4 font-medium text-success">Cheapest</span>}
    </p>
  );
}

const ready = [2, 5, 10, 20, 50] as const;
const amounts = [1_000, 10_000, 50_000, 100_000, 250_000, 500_000, 1_000_000] as const;

function CostTable({ own }: { own?: number }) {
  return (
    <Panel id="table" title="What impressions cost" hint={own === undefined ? "The price of the whole campaign. Your own CPM gets a column too." : "The price of the whole campaign, with your CPM in front."}>
      <table className="mt-4 w-full text-[0.9375rem] max-sm:text-sm [&_thead_th]:pt-2">
        <thead>
          <tr className="border-b">
            <th scope="col" className={cellHead}>
              <span className="max-sm:hidden">Impressions</span>
              <span className="sm:hidden">Shown</span>
            </th>
            {own !== undefined && (
              <th scope="col" className={cn(cellHead, "rounded-t-chip bg-brand-tint font-semibold text-brand-text")}>
                Yours, {writePrice(own)}
              </th>
            )}
            {ready.map((cpm) => (
              <th key={cpm} scope="col" className={cn(cellHead, (cpm === 50 || (own !== undefined && cpm === 2)) && "max-sm:hidden")}>
                ${cpm}
                <span className="max-sm:hidden"> CPM</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {amounts.map((views) => (
            <tr key={views} className="h-11 border-b last:border-b-0">
              <th scope="row" className={cn(cell, "font-normal text-muted-foreground")}>
                <span className="max-sm:hidden">{writeCount(views)}</span>
                <span className="sm:hidden">{writeShort(views)}</span>
              </th>
              {own !== undefined && <td className={cn(cell, "bg-brand-tint font-semibold")}>{costText(own, views)}</td>}
              {ready.map((cpm) => (
                <td key={cpm} className={cn(cell, (cpm === 50 || (own !== undefined && cpm === 2)) && "max-sm:hidden")}>
                  {costText(cpm, views)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </Panel>
  );
}

const costText = (cpm: number, views: number) => usd(costOf(cpm, views)).replace(/\.00$/, "");
