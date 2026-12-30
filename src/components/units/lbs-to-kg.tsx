"use client";

import { useState } from "react";

import { Segmented, Setting } from "@/components/image/fields";
import { BabyChart } from "@/components/units/baby-chart";
import { BarLoad } from "@/components/units/bar-load";
import { CopyLink, decimalOptions, Everyday, layout, Row, SwapLink, UnitBox, WorkingOut } from "@/components/units/parts";
import { ListConverter } from "@/components/units/list-converter";
import { WeightTable, type WeightList } from "@/components/units/weight-table";
import { readNumber, writeEntry, writeResult, type Decimals } from "@/lib/units/number";
import { KG_PER_LB, pairFromHash, pairToHash, poundsAndOunces, readPair, readWeight, splitWeight, stoneAndPounds, toUnit, weightFromHash, weightToHash, type Pair } from "@/lib/units/weight";
import { useHash } from "@/lib/use-hash";

/** The three ways in which people know a weight that is not in kilograms. */
type Kind = "lb" | Pair;

interface State {
  kind: Kind;
  /** The side that was typed in. The other one follows. */
  side: "lb" | "kg";
  /** The box on the left. The second part is for pairs only. */
  left: readonly [string, string];
  kg: string;
}

/** Both sides start empty. */
const START: State = { kind: "lb", side: "lb", left: ["", ""], kg: "" };

const short = (long: string, label: string) => (
  <>
    <span className="md:hidden">{label}</span>
    <span className="max-md:hidden">{long}</span>
  </>
);
const kinds = [
  { value: "lb", label: "Pounds" },
  { value: "lb-oz", label: short("Pounds and ounces", "lb and oz"), name: "Pounds and ounces" },
  { value: "st-lb", label: short("Stone and pounds", "st and lb"), name: "Stone and pounds" },
] as const;

const boxes: Record<Kind, { name: string; units: readonly [string, string][]; example: string }> = {
  lb: { name: "Pounds", units: [["lb", ""]], example: "For example 150 or 7.5" },
  "lb-oz": { name: "Pounds and ounces", units: [["lb", "Pounds"], ["oz", "Ounces"]], example: "For example 7 lb 8 oz" },
  "st-lb": { name: "Stone and pounds", units: [["st", "Stone"], ["lb", "Pounds"]], example: "For example 11 st 4 lb" },
};

const everyday = [
  { name: "Newborn", lb: 7.5, label: "7 lb 8 oz" },
  { name: "Barbell", lb: 45, label: "45 lb" },
  { name: "Checked bag", lb: 50, label: "50 lb" },
  { name: "Adult", lb: 150, label: "150 lb" },
  { name: "Two plates", lb: 225, label: "225 lb" },
];

const range = (from: number, to: number) => Array.from({ length: to - from + 1 }, (_, index) => from + index);
const inKg = (lb: number) => `${writeResult(lb * KG_PER_LB, "2")} kg`;
const lists: readonly WeightList[] = [
  {
    value: "all",
    label: "1 to 500",
    caption: "Pounds to kilograms, 1 to 500 lb",
    values: [...range(1, 10), 12, 15, 20, 25, 30, 35, 40, 45, 50, 60, 70, 80, 90, 100, 110, 120, 125, 130, 135, 140, 150, 160, 170, 175, 180, 190, 200, 225, 250, 275, 300, 315, 350, 400, 405, 450, 495, 500],
    wide: [0, 24],
    phone: [0, 12],
    more: "Show up to 500 lb",
    heads: ["Kilograms"],
    row: (lb) => [inKg(lb)],
  },
  {
    value: "body",
    label: "Body weight",
    caption: "Body weight in pounds, kilograms and stone, 90 to 300 lb",
    values: range(90, 300),
    wide: [55, 79],
    phone: [60, 72],
    more: "Show every pound from 90 to 300",
    heads: ["Kilograms", "Stone and pounds"],
    row: (lb) => [inKg(lb), stoneAndPounds(lb * KG_PER_LB)],
  },
];

/** "6 lb 4 oz" in the first box is the whole weight, so what is in the second one goes. */
const isWhole = (text: string) => readNumber(text) === undefined && readWeight(text, "lb").kg !== undefined;

/** A weight as the text of the left box. */
function write(kg: number, kind: Kind): readonly [string, string] {
  if (kind === "lb") return [writeEntry(Number(toUnit(kg, "lb").toFixed(6))), ""];
  const [first, second] = splitWeight(kg, kind, 4);
  return [writeEntry(first), writeEntry(second)];
}

function fromHash(hash: string): State | undefined {
  const two = pairFromHash(hash);
  if (two) return { ...START, kind: two.pair, left: two.parts };
  const one = weightFromHash(hash);
  return one && (one.box === "kg" ? { ...START, side: "kg", kg: one.text } : { ...START, left: [one.text, ""] });
}

/** Pounds, pounds and ounces, or stone to kilograms. It also works the other way round. */
export function LbsToKg({ aside }: { aside: React.ReactNode }) {
  const shared = fromHash(useHash());
  const [own, setOwn] = useState<State>();
  const [decimals, setDecimals] = useState<Decimals>("auto");
  const state = own ?? shared ?? START;
  const { kind, side } = state;
  const { kg, problem } = side === "kg" ? readWeight(state.kg, "kg") : kind === "lb" ? readWeight(state.left[0], "lb") : readPair(state.left, kind);

  const left = side === "lb" ? state.left : kg === undefined ? START.left : kind === "lb" ? ([writeResult(toUnit(kg, "lb"), decimals), ""] as const) : splitWeight(kg, kind).map((part) => part.toLocaleString("en-US"));
  const result = side === "kg" ? state.kg : kg === undefined ? "" : writeResult(kg, decimals);
  const spoken = kind === "lb" || kg === undefined ? undefined : kind === "lb-oz" ? poundsAndOunces(kg) : stoneAndPounds(kg);
  /** The table compares in pounds, without the crumbs of the calculation. */
  const pounds = kg === undefined ? undefined : Number(toUnit(kg, "lb").toFixed(6));

  const plain = kg === undefined ? undefined : weightToHash(side === "kg" ? kg : (pounds ?? 0) * KG_PER_LB, side);
  const use = (lb: number) => setOwn({ ...state, side: "lb", left: write(lb * KG_PER_LB, kind) });
  const { name, units, example } = boxes[kind];

  function reset() {
    setOwn(START);
    setDecimals("auto");
  }

  return (
    <div className={layout.page}>
      <div data-converter className={layout.card}>
        <Segmented<Kind>
          label="Your weight is in"
          value={kind}
          // The weight stays the same, only the way it is written changes.
          onChange={(next) => setOwn({ ...state, kind: next, left: side === "lb" && kg !== undefined ? write(kg, next) : side === "lb" ? [state.left[0], ""] : state.left })}
          options={kinds}
          className="mb-5"
        />
        <div className={layout.boxes}>
          <UnitBox
            name={name}
            dot="bg-primary"
            parts={units.map(([unit, part], index) => ({
              unit,
              name: part || undefined,
              value: left[index],
              onChange: (next) => setOwn({ ...state, side: "lb", left: index ? [left[0], next] : [next, isWhole(next) ? "" : left[1]] }),
            }))}
            problem={side === "lb" ? problem : undefined}
            // "1234.5" becomes "1,234.5", and "7 lb 8 oz" the numbers that it stands for.
            onBlur={() => side === "lb" && kg !== undefined && (kind === "lb" || state.left.some((text) => text && readNumber(text) === undefined)) && setOwn({ ...state, left: write(kg, kind) })}
            copyText={kg === undefined ? undefined : (spoken ?? `${left[0]} lb`)}
            copyLabel={`Copy ${name.toLowerCase()}`}
            note={kg === undefined ? example : kind === "lb" ? (Number.isInteger(pounds) ? `${writeResult((pounds ?? 0) * 16)} ounces` : poundsAndOunces(kg)) : `${writeResult(toUnit(kg, "lb"), decimals)} pounds in all`}
          />
          {/* The other page has no boxes for ounces or stone, so it gets the weight in pounds. */}
          <SwapLink to="/tools/unit-converters/kg-to-lbs/" name="KG to LBS" hash={plain} />
          <UnitBox
            name="Kilograms"
            dot="bg-amber"
            result
            parts={[{ unit: "kg", value: result, onChange: (next) => setOwn({ ...state, side: "kg", kg: next }) }]}
            problem={side === "kg" ? problem : undefined}
            onBlur={() => side === "kg" && kg !== undefined && setOwn({ ...state, kg: writeEntry(kg) })}
            copyText={result && `${result} kg`}
            copyLabel="Copy kilograms"
            note={kg === undefined ? "The answer appears here" : `${writeResult(kg * 1000)} grams`}
          />
        </div>
        <Everyday title="Everyday weights" items={everyday} chosen={(item) => pounds === item.lb} onPick={(item) => use(item.lb)} onReset={left[0] || left[1] || result || kind !== "lb" || decimals !== "auto" ? reset : undefined} />
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="How it is worked out">
            <WorkingOut kg={kg} from={side} decimals={decimals} typed={side === "lb" ? spoken : undefined} />
          </Setting>
          <Setting title="At a gym with kilo plates">
            <BarLoad kg={kg} />
          </Setting>
          <Setting title="In other units">
            <dl className="-my-3">
              <Row name="Ounces" value={kg === undefined ? "–" : `${writeResult((kg / KG_PER_LB) * 16, decimals)} oz`} />
              {kind !== "st-lb" && <Row name="Stone and pounds" value={kg === undefined ? "–" : stoneAndPounds(kg)} />}
              {kind === "st-lb" && <Row name="Pounds" value={kg === undefined ? "–" : `${writeResult(toUnit(kg, "lb"), decimals)} lb`} />}
              {kg !== undefined && kg >= 1000 && <Row name="Metric tons" value={`${writeResult(kg / 1000, decimals)} t`} />}
            </dl>
          </Setting>
          <Setting title="Decimals">
            <Segmented<Decimals> label="Decimals" value={decimals} onChange={setDecimals} options={decimalOptions} />
          </Setting>
          <Setting title="Send this weight">
            <CopyLink thing="weight" hash={kg !== undefined && side === "lb" && kind !== "lb" ? pairToHash(kg, kind) : plain} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid gap-5 xl:gap-6">
        <WeightTable
          unit="lb"
          lists={lists}
          chosen={pounds}
          onPick={use}
          className="sm:w-88"
          extra={{ value: "baby", label: "Baby", hint: "Pounds across, ounces down. Tap a weight to use it.", content: <BabyChart chosen={pounds} onPick={(lb) => setOwn({ ...state, kind: "lb-oz", side: "lb", left: write(lb * KG_PER_LB, "lb-oz") })} /> }}
        />
        <ListConverter decimals={decimals} />
      </div>
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}
