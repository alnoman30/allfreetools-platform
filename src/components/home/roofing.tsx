"use client";

import { House, RoofIcon } from "@/components/home/house";
import { LengthField } from "@/components/home/length-field";
import { PictureChoice, split, UnitSetting } from "@/components/home/parts";
import { Range, Segmented, Setting } from "@/components/image/fields";
import { Callout, Field, Panel, PercentChips, Stats } from "@/components/money/parts";
import { Answer, ResetButton } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { check, MONEY_OR_ZERO, usd, type Limit } from "@/lib/money/format";
import { convertField, number, plural, readFeet, SQ_M, writeArea, writeFeet, type System } from "@/lib/home/measure";
import { degrees, dripPieces, measureRoof, shopFor, slopeFactor, SQUARE, type RoofKind } from "@/lib/home/roof";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

type Form = { system: System; kind: RoofKind | "area"; a: string; b: string; over: string; pitch: string; area: string; waste: string; per: "3" | "4" | "5"; price: string } & Record<string, string>;

const kinds = [
  { value: "gable", name: "Gable" },
  { value: "hip", name: "Hip" },
  { value: "shed", name: "Shed" },
  { value: "area", name: "By area" },
] as const;
const pitches = Array.from({ length: 19 }, (_, pitch) => String(pitch));
const blank = { system: "us", kind: "gable", a: "", b: "", over: "", pitch: "6", area: "", waste: "", per: "3", price: "" } as Form;
const allowed = { system: ["us", "metric"], kind: kinds.map(({ value }) => value), pitch: pitches, waste: ["", "0", "5", "10", "15", "20"], per: ["3", "4", "5"] };

const AREA: Limit = { min: 1, max: 1_000_000, hint: "Type the area of the roof, such as 1,800." };
const OVER: Record<System, Limit> = { us: { max: 60, hint: "0 to 60" }, metric: { max: 150, hint: "0 to 150" } };
/** The house in the drawing, before anything is typed. */
const example = { length: 40, width: 28 };
/** A hip roof has more cuts than a gable. */
const usualWaste = { gable: 10, hip: 15, shed: 10, area: 10 } as const;

const writePitch = (pitch: number) => (pitch ? `${pitch} in 12` : "Flat");

/** Roof area, squares, bundles of shingles and what else goes on the roof. */
export function RoofingCalculator() {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const { system, kind } = form;
  const us = system === "us";
  const pitch = Number(form.pitch);
  const a = readFeet(form.a, system);
  const b = readFeet(form.b, system);
  const over = check(form.over, OVER[system]);
  const overhang = (over.value ?? 0) / (us ? 12 : 30.48);
  const given = check(form.area, AREA);
  const waste = form.waste === "" ? usualWaste[kind] : Number(form.waste);
  const perSquare = Number(form.per);

  const house = kind !== "area" && a.value && b.value ? { kind, length: a.value, width: b.value, overhang, pitch } : undefined;
  const size = house && measureRoof(house);
  const area = kind === "area" ? given.value && (us ? given.value : given.value / SQ_M) : size?.area;
  const buy = area ? shopFor({ area, waste, perSquare, pitch: kind === "area" ? undefined : pitch }) : undefined;
  const price = check(form.price, MONEY_OR_ZERO);
  const tooFlat = kind !== "area" && pitch < 2;
  const low = kind !== "area" && pitch >= 2 && pitch < 4;

  function measureIn(next: System) {
    if (next === system) return;
    const { value } = over;
    set({
      system: next,
      a: convertField(form.a, system, next),
      b: convertField(form.b, system, next),
      over: value === undefined ? form.over : String(Math.round(next === "metric" ? value * 2.54 : value / 2.54)),
      area: given.value === undefined ? form.area : number(next === "metric" ? given.value * SQ_M : given.value / SQ_M),
    });
  }

  // Before anything is typed, the list shows what will be counted.
  const list = buy ?? { bundles: 0, felt: 0, nails: 0 };
  const edges = size ?? (kind === "area" ? undefined : measureRoof({ kind, ...example, overhang: 1, pitch }));
  const lines: readonly (readonly [name: string, amount: string, how: string])[] = [
    ["Shingles", plural(list.bundles, "bundle"), `${perSquare} for each square`],
    ["Underlayment, No. 15 felt", plural(list.felt, "roll"), low ? "two layers, 2 squares for each roll" : "4 squares for each roll"],
    ["Roofing nails", `${list.nails.toLocaleString("en-US")} lb`, "2 lb for each square"],
    ...(edges && edges.ridge + edges.hips > 0 ? ([["Ridge caps", writeFeet(Math.ceil(edges.ridge + edges.hips), system), edges.hips ? "for the ridge and the hips" : "for the ridge"]] as const) : []),
    ...(edges
      ? ([
          ["Starter strip", writeFeet(Math.ceil(edges.eaves + edges.rakes), system), edges.rakes ? "for the eaves and the sloping edges" : "for the eaves"],
          ["Drip edge", plural(dripPieces(edges.eaves + edges.rakes), "piece"), "10 feet long each"],
        ] as const)
      : []),
  ];

  const shown = house ?? { kind: kind === "area" ? ("gable" as const) : kind, length: a.value ?? example.length, width: b.value ?? example.width, overhang: overhang || 1, pitch };
  const others = pitches.map(Number).filter((value) => value % 2 === 0 || value === pitch || value === 5);

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className={split}>
          <div className="grid content-start gap-4">
            <PictureChoice label="Kind of roof" value={kind} onChange={(value) => set({ kind: value })} options={kinds.map((option) => ({ ...option, picture: <RoofIcon kind={option.value} /> }))} />
            {kind === "area" ? (
              <Field label="Area of the roof, along the slope" unit={us ? "sq ft" : "m²"} placeholder={us ? "1,800" : "170"} value={form.area} onChange={(text) => set({ area: text })} problem={given.problem} />
            ) : (
              <>
                <div className="grid gap-4 min-[30rem]:grid-cols-2">
                  <LengthField label={kind === "gable" ? "Length, along the ridge" : "Length of the house"} system={system} value={form.a} sample={us ? "40" : "12"} onChange={(text) => set({ a: text })} problem={a.problem} />
                  <LengthField label={kind === "gable" ? "Width, gable side" : kind === "shed" ? "Width, up the slope" : "Width of the house"} system={system} value={form.b} sample={us ? "28" : "8.5"} onChange={(text) => set({ b: text })} problem={b.problem} />
                </div>
                <div className="rounded-control border border-input px-4 pt-3 pb-3.5">
                  <Range label="Pitch" min={0} max={18} value={pitch} onChange={(value) => set({ pitch: String(value) })} format={(value) => (value ? `${writePitch(value)}, ${number(Number(degrees(value).toFixed(1)))}°` : "Flat")} />
                  <p className="mt-1 text-sm text-tertiary">Hold a level against the roof. At 12 inches along the level, measure straight down to the roof.</p>
                </div>
                <Field label="Overhang on all sides" unit={us ? "in" : "cm"} placeholder={us ? "12" : "30"} value={form.over} onChange={(text) => set({ over: text })} problem={over.problem && `Type ${over.problem}.`} />
              </>
            )}
            <div className="-mt-1 -mr-3 flex justify-end">
              <ResetButton disabled={untouched} onClick={reset} />
            </div>
          </div>
          <House
            roof={shown}
            faint={!area}
            marks={{ length: kind === "area" ? undefined : writeFeet(shown.length, system), width: kind === "area" ? undefined : writeFeet(shown.width, system), pitch: kind === "area" ? undefined : writePitch(pitch) }}
            label={house ? `A house with a ${kind} roof, ${writeFeet(house.length, system)} by ${writeFeet(house.width, system)}, pitch ${writePitch(pitch)}.` : `An example of a house with a ${shown.kind} roof.`}
          />
        </div>

        <Answer
          className="mt-5"
          title="Shingles to buy"
          copyText={buy && `${plural(buy.bundles, "bundle")} for ${writeArea(area!, system)} of roof`}
          note={buy ? `${number(area! / SQUARE)} squares of roof, and ${waste}% extra for cuts` : kind === "area" ? "Fill in the area." : "Fill in the length and the width."}
        >
          {buy ? plural(buy.bundles, "bundle") : "–"}
        </Answer>
        <Stats
          items={[
            { name: "Roof area", value: area ? writeArea(area, system) : undefined, note: size && pitch ? `${number(Number(size.factor.toFixed(3)))} times the ground below` : undefined },
            { name: "Squares to buy", value: buy && number(buy.squares), note: buy && "100 sq ft each, extra included" },
            { name: "Cost", value: buy && price.value ? usd(buy.squares * price.value) : undefined, note: price.value ? `at ${usd(price.value)} for a square` : "with a price in the panel" },
          ]}
        />
        {buy && tooFlat && <Callout title="Too flat for shingles">Asphalt shingles need a pitch of at least 2 in 12. For less, ask a roofer about a membrane or rolled roofing.</Callout>}
        {buy && low && <Callout title="Two layers of underlayment">From 2 in 12 up to 4 in 12, US building codes ask for a double layer below shingles. The list counts it.</Callout>}
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Extra for cuts">
          <PercentChips label="Extra for cuts" values={[5, 10, 15, 20]} value={waste} onPick={(percent) => set({ waste: String(percent) })} className="grid-cols-4" />
          <p className="mt-2 text-sm text-tertiary">10% is common for a plain gable, and 15% for a hip roof. Take 20% for valleys and dormers.</p>
        </Setting>
        <Setting title="Bundles in a square" hint="Most shingles have 3. Heavy ones have 4 or 5. The label says how much a bundle covers.">
          <Segmented label="Bundles in a square" value={form.per} onChange={(per) => set({ per })} options={(["3", "4", "5"] as const).map((value) => ({ value, label: value }))} />
        </Setting>
        <Setting title="Price">
          <Field small label="For one square" unit="$" placeholder="120" value={form.price} onChange={(text) => set({ price: text })} problem={price.problem} />
        </Setting>
        <UnitSetting system={system} onChange={measureIn} />
        <Setting title="Share">
          <CopyLink thing="roof" hash={buy ? link : undefined} />
        </Setting>
      </div>

      <div className={cn("grid min-w-0 gap-5 lg:col-span-2 xl:gap-6", kind !== "area" && "xl:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]")}>
        <Panel id="list" title="Your shopping list" hint={buy ? `For ${writeArea(area!, system)} of roof, with ${waste}% extra.` : "It fills up when the size of the roof is known."}>
          <ul className="mt-3">
            {lines.map(([name, amount, how]) => (
              <li key={name} className="flex min-h-13 items-center justify-between gap-4 border-b px-1 py-2 last:border-b-0">
                <span className="min-w-0">
                  <span className="block font-medium">{name}</span>
                  <span className="block text-sm text-muted-foreground">{how}</span>
                </span>
                <span className={cn("shrink-0 text-h4 font-semibold tabular-nums", !buy && "text-tertiary")}>{buy ? amount : "–"}</span>
              </li>
            ))}
          </ul>
        </Panel>
        {kind !== "area" && (
          <Panel id="pitches" title={house ? "The same house with another pitch" : "What the pitch does"} hint="A steeper roof is larger. Tap a pitch to use it.">
            <ul className="mt-3 grid gap-x-6 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              {others.map((value) => (
                <li key={value} className="border-b">
                  <button type="button" aria-pressed={value === pitch} onClick={() => set({ pitch: String(value) })} className={cn("flex h-11 w-full items-center justify-between gap-3 rounded-control px-2 text-left tabular-nums transition-colors duration-120 hover:bg-brand-tint", value === pitch && "bg-brand-tint font-semibold text-brand-text")}>
                    <span>{writePitch(value)}</span>
                    <span className={cn(value !== pitch && "text-muted-foreground")}>{house ? writeArea(measureRoof({ ...house, pitch: value }).area, system) : `× ${slopeFactor(value).toFixed(3)}`}</span>
                  </button>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
    </div>
  );
}
