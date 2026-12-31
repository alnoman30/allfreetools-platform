"use client";

import { Bed } from "@/components/home/bed";
import { LengthField } from "@/components/home/length-field";
import { split, UnitSetting } from "@/components/home/parts";
import { Segmented, Setting } from "@/components/image/fields";
import { Callout, Field, Panel, PercentChips, Stats } from "@/components/money/parts";
import { Answer, Chart, ResetButton } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { check, MONEY_OR_ZERO, usd, type Limit } from "@/lib/money/format";
import { gravelFor, KG_PER_TON, materials, POUNDS_PER_TON, type Material } from "@/lib/home/gravel";
import { convertField, CU_M, number, plural, readFeet, SQ_M, writeFeet, type System } from "@/lib/home/measure";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

type Form = {
  system: System;
  shape: "rectangle" | "circle" | "area";
  a: string;
  b: string;
  area: string;
  depth: string;
  stone: Material;
  /** Empty for what is usual with this material. */
  pack: string;
  tons: string;
  price: string;
  per: "ton" | "yard";
} & Record<string, string>;

const kinds = Object.keys(materials) as Material[];
const blank = { system: "us", shape: "rectangle", a: "", b: "", area: "", depth: "", stone: "crushed-stone", pack: "", tons: "", price: "", per: "ton" } as Form;
const allowed = { system: ["us", "metric"], shape: ["rectangle", "circle", "area"], stone: kinds, pack: ["", "0", "5", "10", "25", "33"], per: ["ton", "yard"] };

const AREA: Limit = { min: 0.01, max: 10_000_000, hint: "Type an area, such as 200." };
const TONS: Limit = { min: 0.1, max: 5, hint: "0.1 to 5" };
const deepness: Record<System, Limit> = { us: { min: 0.1, max: 120, hint: "Type 0.1 to 120 inches." }, metric: { min: 0.1, max: 300, hint: "Type 0.1 to 300 cm." } };
const CM_PER_FOOT = 30.48;

/** How deep it usually is, in inches. */
const projects = [
  ["Flower bed", "2 to 3", 3],
  ["Path", "2 to 4", 3],
  ["Base under a patio", "4 to 6, packed", 4],
  ["Driveway", "8 to 12, in layers", 10],
] as const;

/** Cubic yards, tons, bags and the price of stone for a bed, a path or a drive. */
export function GravelCalculator() {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const { system, shape, stone } = form;
  const us = system === "us";
  const rule = materials[stone];

  const a = readFeet(form.a, system);
  const b = readFeet(form.b, system);
  const given = check(form.area, AREA);
  const area = shape === "area" ? given.value && (us ? given.value : given.value / SQ_M) : shape === "circle" ? a.value && (Math.PI * a.value ** 2) / 4 : a.value && b.value && a.value * b.value;
  const depthRead = check(form.depth, deepness[system]);
  const depth = depthRead.value && depthRead.value / (us ? 12 : CM_PER_FOOT);
  const own = check(form.tons, TONS);
  const tons = own.value ?? rule.tons;
  const pack = form.pack === "" ? (rule.pack ?? 0) : Number(form.pack);
  const load = area && depth ? gravelFor({ area, depth, tons, pack }) : undefined;
  const price = check(form.price, MONEY_OR_ZERO);
  const metricTons = (value: number) => (value * KG_PER_TON) / 1000;

  /** Large amounts in the unit that is used where people measure this way. */
  const volume = (cubicFeet: number) => (us ? cubicFeet / 27 : cubicFeet * CU_M);
  const volumeName = us ? "cubic yards" : "cubic meters";
  const weight = (usTons: number) => (us ? plural2(usTons, "ton") : `${number(metricTons(usTons))} t`);
  const sold = load && (form.per === "ton" ? (us ? load.tons : metricTons(load.tons)) : volume(load.cubicFeet));
  const saleUnit = form.per === "ton" ? "ton" : us ? "cubic yard" : "m³";
  const writeDepth = (value: number) => (us ? `${number(value)} in` : `${number(value)} cm`);

  function measureIn(next: System) {
    if (next === system) return;
    const change = (text: string, factor: number, limit: Limit) => {
      const { value } = check(text, limit);
      return value === undefined ? text : String(Number((next === "metric" ? value * factor : value / factor).toFixed(2)));
    };
    set({ system: next, a: convertField(form.a, system, next), b: convertField(form.b, system, next), area: change(form.area, SQ_M, AREA), depth: change(form.depth, 2.54, deepness[system]), price: "" });
  }

  const depths = us ? [1, 2, 3, 4, 5, 6, 8, 10, 12] : [2.5, 5, 7.5, 10, 12.5, 15, 20, 25, 30];
  const sample = { a: us ? "20" : "6", b: us ? "10" : "3", depth: us ? "3" : "8" };
  const known = area !== undefined && area > 0;

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="flex items-center justify-between gap-3">
          <p id="stone" className="text-sm font-medium">
            What do you need?
          </p>
          <div className="-mr-3">
            <ResetButton disabled={untouched} onClick={reset} />
          </div>
        </div>
        <div role="group" aria-labelledby="stone" className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-5 xl:grid-cols-9">
          {kinds.map((kind) => {
            const chosen = kind === stone;
            return (
              <button key={kind} type="button" aria-pressed={chosen} title={materials[kind].use} onClick={() => set({ stone: kind, tons: "", pack: "" })} className={cn("group flex min-w-0 flex-col rounded-control border p-1 text-left transition-colors duration-120", chosen ? "border-brand-line bg-brand-tint" : "border-border hover:border-brand-line")}>
                <span aria-hidden className="block h-12 w-full rounded-[0.1875rem] bg-[size:4.5rem]" style={{ backgroundImage: `url(/assets/gravel/${kind}.svg)` }} />
                <span className={cn("flex flex-1 items-center justify-center px-0.5 pt-1.5 pb-1 text-center text-[0.8125rem] leading-4 font-medium", chosen && "text-brand-text")}>{materials[kind].name}</span>
              </button>
            );
          })}
        </div>

        <div className={cn(split, "mt-5")}>
          <div className="grid content-start gap-4">
            <Segmented
              label="Shape of the area"
              value={shape}
              onChange={(value) => set({ shape: value })}
              options={[
                { value: "rectangle", label: "Rectangle" },
                { value: "circle", label: "Circle" },
                { value: "area", label: "By area" },
              ]}
            />
            {shape === "area" ? (
              <Field label="Area" unit={us ? "sq ft" : "m²"} placeholder={us ? "200" : "20"} value={form.area} onChange={(text) => set({ area: text })} problem={given.problem} />
            ) : (
              <div className={cn("grid gap-4", shape === "rectangle" && "min-[30rem]:grid-cols-2")}>
                <LengthField label={shape === "circle" ? "Diameter" : "Length"} system={system} value={form.a} sample={sample.a} onChange={(text) => set({ a: text })} problem={a.problem} />
                {shape === "rectangle" && <LengthField label="Width" system={system} value={form.b} sample={sample.b} onChange={(text) => set({ b: text })} problem={b.problem} />}
              </div>
            )}
            <div>
              <Field label="Depth" unit={us ? "in" : "cm"} placeholder={sample.depth} value={form.depth} onChange={(text) => set({ depth: text })} problem={depthRead.problem} />
              <div role="group" aria-label="Usual depths" className="mt-2 grid grid-cols-4 gap-2">
                {(us ? [2, 3, 4, 6] : [5, 8, 10, 15]).map((value) => (
                  <button key={value} type="button" aria-pressed={depthRead.value === value} onClick={() => set({ depth: String(value) })} className={cn("h-10 rounded-control border text-sm font-medium tabular-nums transition-colors duration-120", depthRead.value === value ? "border-brand-line bg-brand-tint text-brand-text" : "border-input hover:border-brand-line")}>
                    {writeDepth(value)}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <Bed
            round={shape === "circle"}
            length={shape === "area" ? Math.sqrt((area || 200) * 1.6) : (a.value ?? (shape === "circle" ? 12 : 20))}
            width={shape === "area" ? Math.sqrt((area || 200) / 1.6) : shape === "circle" ? (a.value ?? 12) : (b.value ?? 10)}
            depth={depth || 0.25}
            material={stone}
            faint={!load}
            marks={{
              length: shape === "area" ? (known ? `${number(us ? area : area * SQ_M)} ${us ? "sq ft" : "m²"}` : undefined) : writeFeet(a.value ?? (us ? Number(sample.a) : Number(sample.a) / 0.3048), system),
              width: shape === "rectangle" ? writeFeet(b.value ?? (us ? Number(sample.b) : Number(sample.b) / 0.3048), system) : undefined,
              depth: `${writeDepth(depthRead.value ?? Number(sample.depth))} deep`,
            }}
            label={load ? `${rule.name}, ${writeDepth(depthRead.value!)} deep.` : `An example with ${rule.name.toLowerCase()}.`}
          />
        </div>

        <Answer
          className="mt-5"
          title={`${rule.name} to order`}
          copyText={load && `${number(volume(load.cubicFeet))} ${volumeName}, about ${weight(load.tons)}`}
          note={load ? (pack ? `${number(volume(load.bed))} for the bed, and ${pack}% more because it packs down` : `${number(us ? load.cubicFeet : load.cubicFeet * CU_M * 1000)} ${us ? "cubic feet" : "liters"} for ${number(us ? area! : area! * SQ_M)} ${us ? "square feet" : "square meters"}`) : "Fill in the size and the depth."}
        >
          {load ? `${number(volume(load.cubicFeet))} ${volumeName}` : "–"}
        </Answer>
        <Stats
          items={[
            { name: "Weight", value: load && `About ${weight(load.tons)}`, note: load && (us ? `${Math.round(load.tons * POUNDS_PER_TON).toLocaleString("en-US")} pounds` : `${Math.round(load.tons * KG_PER_TON).toLocaleString("en-US")} kg`) },
            { name: "In bags", value: load && plural(load.bags, "bag"), note: us ? "of 0.5 cubic feet" : "of 14 liters" },
            { name: "Cost", value: sold && price.value ? usd(sold * price.value) : undefined, note: price.value ? `at ${usd(price.value)} for 1 ${saleUnit}` : "with a price in the panel" },
          ]}
        />
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Extra for packing">
          <PercentChips label="Extra for packing" values={[0, 5, 10, 25]} value={pack} onPick={(percent) => set({ pack: String(percent) })} className="grid-cols-4" />
          {rule.pack && form.pack === "" ? (
            <Callout title={`${rule.name} gets thinner`}>It is rolled or stamped firm, so the usual extra of {rule.pack}% is already in the result.</Callout>
          ) : (
            <p className="mt-2 text-sm text-tertiary">Loose stone that is only raked needs none. A base that is packed needs about 25%.</p>
          )}
        </Setting>
        <Setting title="Price">
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] items-end gap-2">
            <Field small label={`For 1 ${saleUnit}`} unit="$" placeholder="45" value={form.price} onChange={(text) => set({ price: text })} problem={price.problem && "Type a price."} />
            <Segmented
              label="Price for"
              value={form.per}
              onChange={(per) => set({ per })}
              options={[
                { value: "ton", label: "Ton" },
                { value: "yard", label: us ? "Yard" : "m³" },
              ]}
            />
          </div>
        </Setting>
        <Setting title="Weight" hint={us ? "Ask your seller. Wet stone weighs more, and sizes differ." : "In US tons for a cubic yard. Ask your seller."}>
          <Field small label={`${rule.name}, loose`} unit="tons / cu yd" placeholder={String(rule.tons)} value={form.tons} onChange={(text) => set({ tons: text })} problem={own.problem} />
        </Setting>
        <UnitSetting system={system} onChange={measureIn} />
        <Setting title="Share">
          <CopyLink thing="load" hash={load ? link : undefined} />
        </Setting>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 xl:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] xl:gap-6">
        <Chart
          id="depths"
          title={known ? "The same area at other depths" : us ? "200 square feet at other depths" : "20 square meters at other depths"}
          hint={`${rule.name}${pack ? `, with ${pack}% for packing` : ""}.`}
          heads={["Depth", "Amount"]}
          rows={depths.map((value) => {
            const each = gravelFor({ area: known ? area : us ? 200 : 20 / SQ_M, depth: value / (us ? 12 : CM_PER_FOOT), tons, pack });
            return [writeDepth(value), `${number(volume(each.cubicFeet))} ${us ? "cu yd" : "m³"}, ${weight(each.tons)}`] as const;
          })}
          columns="columns-1 sm:columns-2 lg:columns-3 xl:columns-2"
        />
        <Panel id="projects" title="How deep should it be?" hint="In inches, for the finished bed. Tap one to use it.">
          <ul className="mt-3">
            {projects.map(([name, range, inches]) => (
              <li key={name} className="border-b last:border-b-0">
                <button type="button" onClick={() => set({ depth: us ? String(inches) : String(Math.round(inches * 2.54)) })} className="flex min-h-12 w-full items-center justify-between gap-4 rounded-control px-2 text-left transition-colors duration-120 hover:bg-brand-tint">
                  <span className="font-medium">{name}</span>
                  <span className="text-muted-foreground tabular-nums">{range}</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm text-tertiary">For a drive, large stone goes to the bottom and smaller stone on top. Work out each layer on its own.</p>
        </Panel>
      </div>
    </div>
  );
}

/** "1 ton", "5.4 tons" */
const plural2 = (value: number, one: string) => `${number(value)} ${number(value) === "1" ? one : `${one}s`}`;
