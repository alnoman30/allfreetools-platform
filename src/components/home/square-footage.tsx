"use client";

import { Plus, X } from "lucide-react";

import { LengthField } from "@/components/home/length-field";
import { PictureChoice, split, UnitSetting } from "@/components/home/parts";
import { Plan, ShapeIcon } from "@/components/home/plan";
import { Setting, ToggleRow } from "@/components/image/fields";
import { Callout, Field, Panel, PercentChips, Stats } from "@/components/money/parts";
import { Answer, ResetButton } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { check, MONEY_OR_ZERO, usd, type Limit } from "@/lib/money/format";
import { convertField, number, plural, readFeet, SQ_M, toField, whole, writeArea, writeFeet, type System } from "@/lib/home/measure";
import { areaOf, edgeOf, shapeProblem, shapes, type Shape } from "@/lib/home/shapes";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

const MOST = 8;
const letters = ["a", "b", "c", "d"] as const;
const indexes = Array.from({ length: MOST }, (_, index) => index);
const kinds = Object.keys(shapes) as Shape[];

type Form = Record<string, string> & { system: System; count: string; now: string; extra: string; box: string; price: string };

/** Up to eight areas. Each has a shape, four lengths, and a mark when it is left out. */
const blank = {
  system: "us",
  count: "1",
  now: "0",
  extra: "0",
  box: "",
  price: "",
  ...Object.fromEntries(indexes.flatMap((index) => [[`s${index}`, "rectangle"], [`m${index}`, ""], ...letters.map((letter) => [`${letter}${index}`, ""])])),
} as Form;
const allowed = {
  system: ["us", "metric"],
  count: indexes.map((index) => String(index + 1)),
  now: indexes.map(String),
  extra: ["0", "5", "10", "15", "20"],
  ...Object.fromEntries(indexes.flatMap((index) => [[`s${index}`, kinds], [`m${index}`, ["", "out"]]])),
};
const BOX: Limit = { min: 0.01, max: 10_000, hint: "Type a number above 0, such as 20." };

/** Usual sizes, in feet. */
const rooms = [
  ["Bathroom", 8, 5],
  ["Bedroom", 12, 10],
  ["Large bedroom", 16, 14],
  ["Living room", 20, 16],
  ["Parking space", 18, 9],
  ["One-car garage", 22, 12],
  ["Two-car garage", 24, 24],
  ["Deck", 16, 12],
] as const;

/** The area of rooms, walls and yards, one by one and together. */
export function SquareFootage() {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const { system } = form;
  const count = Number(form.count);
  const now = Math.min(Number(form.now), count - 1);

  const areas = indexes.slice(0, count).map((index) => {
    const shape = form[`s${index}`] as Shape;
    const { fields } = shapes[shape];
    const read = fields.map((_, at) => readFeet(form[`${letters[at]}${index}`], system));
    const known = read.every(({ value }) => value !== undefined);
    const sizes = read.map(({ value }) => value ?? 0);
    const problem = known ? shapeProblem(shape, sizes) : undefined;
    return { shape, read, sizes, problem, out: form[`m${index}`] === "out", area: known && !problem ? areaOf(shape, sizes) : undefined, edge: known && !problem ? edgeOf(shape, sizes) : undefined };
  });
  const active = areas[now];
  const rule = shapes[active.shape];
  const done = areas.filter(({ area }) => area !== undefined);
  const sum = done.reduce((total, { area, out }) => total + (out ? -area! : area!), 0);
  const total = done.length ? sum : undefined;
  const good = total !== undefined && total > 0;

  const extra = Number(form.extra);
  const box = check(form.box, BOX);
  const price = check(form.price, MONEY_OR_ZERO);
  const buy = good ? total * (1 + extra / 100) : undefined;
  /** In the unit that is on the box and on the price tag. */
  const mine = (feet: number) => (system === "metric" ? feet * SQ_M : feet);
  const unit = system === "metric" ? "m²" : "sq ft";
  const boxes = buy !== undefined && box.value ? whole(mine(buy) / box.value) : undefined;

  const change = (index: number, part: Partial<Record<"s" | "m" | "a" | "b" | "c" | "d", string>>) => set(Object.fromEntries(Object.entries(part).map(([key, value]) => [`${key}${index}`, value])) as Partial<Form>);
  const rowOf = (index: number) => ["s", "m", ...letters].map((key) => form[`${key}${index}`]);

  function add() {
    set({ count: String(count + 1), now: String(count) } as Partial<Form>);
  }
  function remove(index: number) {
    const rows = indexes.map(rowOf);
    rows.splice(index, 1);
    rows.push(["rectangle", "", "", "", "", ""]);
    set({ ...Object.fromEntries(rows.flatMap((row, at) => ["s", "m", ...letters].map((key, part) => [`${key}${at}`, row[part]]))), count: String(count - 1), now: String(Math.max(0, Math.min(now, count - 2))) } as Partial<Form>);
  }
  function measureIn(next: System) {
    if (next === system) return;
    const lengths = indexes.flatMap((index) => letters.map((letter) => [`${letter}${index}`, convertField(form[`${letter}${index}`], system, next)]));
    set({ ...Object.fromEntries(lengths), system: next, box: "", price: "" } as Partial<Form>);
  }

  const single = count === 1;
  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="mb-4 flex flex-wrap items-center gap-2" role="group" aria-label="Areas">
          {areas.map(({ area, out }, index) => (
            <span key={index} className={cn("flex h-10 items-center rounded-control border transition-colors duration-120", index === now ? "border-brand-line bg-brand-tint" : "border-input hover:border-brand-line")}>
              <button type="button" aria-pressed={index === now} onClick={() => set({ now: String(index) } as Partial<Form>)} className={cn("flex h-full items-center gap-2 rounded-control pl-3 text-sm font-medium", single ? "pr-3" : "pr-1.5", index === now && "text-brand-text")}>
                Area {index + 1}
                {area !== undefined && <span className="font-normal text-muted-foreground tabular-nums">{`${out ? "−" : ""}${writeArea(area, system)}`}</span>}
              </button>
              {!single && (
                <button type="button" aria-label={`Remove area ${index + 1}`} onClick={() => remove(index)} className="grid h-full w-8 place-items-center rounded-control text-tertiary hover:text-foreground">
                  <X className="size-4" />
                </button>
              )}
            </span>
          ))}
          {count < MOST && (
            <button type="button" onClick={add} className="flex h-10 items-center gap-1.5 rounded-control px-3 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint">
              <Plus aria-hidden className="size-4.5" strokeWidth={1.75} />
              Add another area
            </button>
          )}
          <div className="-mr-3 ml-auto">
            <ResetButton disabled={untouched} onClick={reset} />
          </div>
        </div>

        <div className={split}>
          <div className="grid content-start gap-4">
            <PictureChoice label="Shape" value={active.shape} onChange={(shape) => change(now, { s: shape })} options={kinds.map((kind) => ({ value: kind, name: shapes[kind].name, picture: <ShapeIcon shape={kind} /> }))} />
            <div className={cn("grid gap-4", rule.fields.length > 1 && "min-[30rem]:grid-cols-2")}>
              {rule.fields.map((name, at) => (
                <LengthField
                  key={name}
                  label={name}
                  system={system}
                  value={form[`${letters[at]}${now}`]}
                  sample={splitSample(rule.sample[at], system)}
                  onChange={(text) => change(now, { [letters[at]]: text })}
                  problem={active.read[at].problem}
                  className={cn(rule.fields.length === 3 && at === 2 && "min-[30rem]:col-span-2")}
                />
              ))}
            </div>
            {active.problem && (
              <p role="alert" className="text-sm text-error">
                {active.problem}
              </p>
            )}
            {(count > 1 || active.out) && (
              <div className="rounded-control border border-border px-4 py-3">
                <ToggleRow label="Leave this area out" note="For a window, a closet or a pond. It is taken off the total." checked={active.out} onChange={(out) => change(now, { m: out ? "out" : "" })} />
              </div>
            )}
          </div>
          <Plan
            shape={active.shape}
            sizes={active.area === undefined ? rule.sample : active.sizes}
            faint={active.area === undefined}
            system={system}
            label={active.area === undefined ? "An example of this shape." : `${rule.name}, ${rule.fields.map((name, at) => `${name.toLowerCase()} ${writeFeet(active.sizes[at], system)}`).join(", ")}.`}
          />
        </div>

        <Answer
          className="mt-5"
          title={count > 1 ? "Together" : "Area"}
          copyText={good ? writeArea(total, system) : undefined}
          problem={total !== undefined && total <= 0 ? "More is left out than there is." : undefined}
          note={good ? (system === "metric" ? `${number(total)} square feet` : `${number(total / 9)} square yards, or ${number(total * SQ_M)} square meters`) : "Fill in the sizes."}
        >
          {good ? (system === "metric" ? `${number(total * SQ_M)} m²` : `${number(total)} square feet`) : "–"}
        </Answer>
        <Stats
          items={[
            { name: extra ? `With ${extra}% extra` : "To buy", value: buy === undefined ? undefined : writeArea(buy, system), note: boxes === undefined ? undefined : plural(boxes, "box", "boxes") },
            count === 1 && active.edge !== undefined
              ? { name: "All the way around", value: writeFeet(active.edge, system), note: "for baseboard, edging or a fence" }
              : { name: "In acres", value: good ? number(total / 43_560) : undefined, note: good ? "43,560 square feet each" : undefined },
            { name: "Cost", value: buy !== undefined && price.value ? usd(mine(buy) * price.value) : undefined, note: price.value ? `at ${usd(price.value)} for 1 ${unit}` : "with a price in the panel" },
          ]}
        />
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Extra for cuts and mistakes">
          <PercentChips label="Extra" values={[0, 5, 10, 15]} value={extra} onPick={(percent) => set({ extra: String(percent) } as Partial<Form>)} className="grid-cols-4" />
          {extra === 0 ? (
            <p className="mt-2 text-sm text-tertiary">Floors and tiles need about 10% more than the room, because pieces are cut at the walls.</p>
          ) : (
            buy !== undefined && (
              <Callout good title={`Buy ${writeArea(buy, system)}`}>
                {writeArea(buy - total!, system)} more than the area itself.
              </Callout>
            )
          )}
        </Setting>
        <Setting title="Boxes and price">
          <div className="grid grid-cols-2 gap-2">
            <Field small label="One box covers" unit={unit} placeholder="20" value={form.box} onChange={(text) => set({ box: text } as Partial<Form>)} problem={box.problem && "Above 0"} />
            <Field small label={`Price for 1 ${unit}`} unit="$" placeholder="3.50" value={form.price} onChange={(text) => set({ price: text } as Partial<Form>)} problem={price.problem && "Type a price."} />
          </div>
        </Setting>
        <UnitSetting system={system} onChange={measureIn} />
        <Setting title="Share">
          <CopyLink thing="area" hash={good ? link : undefined} />
        </Setting>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Panel id="sizes" title="How large is that?" hint="Usual sizes, all drawn to the same scale. Tap one to use it.">
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
            {rooms.map(([name, long, wide]) => (
              <button
                key={name}
                type="button"
                onClick={() => {
                  change(now, { s: "rectangle", a: toField(long, system), b: toField(wide, system) });
                }}
                className="flex min-w-0 flex-col items-center rounded-control border border-border px-2 pt-4 pb-3 text-center transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint"
              >
                <svg aria-hidden viewBox="0 0 26 26" className="w-full max-w-26">
                  <rect x={13 - long / 2} y={26 - wide - 0.5} width={long} height={wide} rx="0.4" fill="color-mix(in oklab, var(--bg-brand) 24%, white)" stroke="var(--bg-brand)" strokeWidth="0.6" />
                </svg>
                <span className="mt-3 text-sm leading-4.5 font-medium">{name}</span>
                <span className="mt-0.5 text-sm text-muted-foreground tabular-nums">{writeArea(long * wide, system)}</span>
              </button>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}

const splitSample = (feet: number, system: System) => (system === "metric" ? toField(feet, system) : String(feet));
