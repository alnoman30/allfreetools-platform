"use client";

import { useState } from "react";

import { Segmented, Setting } from "@/components/image/fields";
import { CopyLink, decimalOptions, Everyday, layout, Row, SwapLink, UnitBox, WorkingOut } from "@/components/units/parts";
import { WeightTable, type WeightList } from "@/components/units/weight-table";
import { writeEntry, writeResult, type Decimals } from "@/lib/units/number";
import { KG_PER_LB, poundsAndOunces, readWeight, stoneAndPounds, toUnit, weightFromHash, weightToHash, type Entry, type WeightUnit } from "@/lib/units/weight";
import { useHash } from "@/lib/use-hash";

/** Both boxes start empty. */
const START: Entry = { box: "kg", text: "" };
const everyday = [
  { name: "Newborn", kg: 3.5 },
  { name: "Carry-on", kg: 10 },
  { name: "Barbell", kg: 20 },
  { name: "Checked bag", kg: 23 },
  { name: "Adult", kg: 70 },
].map((item) => ({ ...item, label: `${item.kg} kg` }));

const row = (kg: number) => [`${writeResult(kg / KG_PER_LB, "2")} lb`, poundsAndOunces(kg)] as const;
const lists: readonly WeightList[] = [
  {
    value: "all",
    label: "1 to 100 kg",
    caption: "Kilograms to pounds, 1 to 100 kg",
    values: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 23, 25, 30, 40, 50, 60, 70, 75, 80, 90, 100],
    wide: [0, 24],
    phone: [0, 12],
    more: "Show up to 100 kg",
    heads: ["Pounds", "Pounds and ounces"],
    row,
  },
  {
    value: "body",
    label: "Body weight",
    caption: "Body weight in kilograms and pounds, 40 to 120 kg",
    values: Array.from({ length: 81 }, (_, index) => index + 40),
    wide: [10, 34],
    phone: [20, 32],
    more: "Show every kilogram from 40 to 120",
    heads: ["Pounds", "Pounds and ounces"],
    row,
  },
];

/** Kilograms and pounds, both ways. The box that was typed in leads, the other one follows. */
export function KgToLbs({ aside }: { aside: React.ReactNode }) {
  const shared = weightFromHash(useHash());
  const [own, setOwn] = useState<Entry>();
  const [decimals, setDecimals] = useState<Decimals>("auto");
  const { box, text } = own ?? shared ?? START;
  const { kg, problem } = readWeight(text, box);

  const hash = kg === undefined ? undefined : weightToHash(kg, box);
  const pick = (value: number) => setOwn({ box: "kg", text: writeEntry(value) });

  function reset() {
    setOwn(START);
    setDecimals("auto");
  }

  function field(unit: WeightUnit) {
    const leads = unit === box;
    const value = leads ? text : kg === undefined ? "" : writeResult(toUnit(kg, unit), decimals);
    return {
      parts: [{ unit, value, onChange: (next: string) => setOwn({ box: unit, text: next }) }],
      problem: leads ? problem : undefined,
      copyText: value && `${value} ${unit}`,
      // "1234.5" becomes "1,234.5", and "7 lb 8 oz" the number that it stands for.
      onBlur: () => leads && kg !== undefined && setOwn({ box, text: writeEntry(toUnit(kg, unit)) }),
    };
  }

  return (
    <div className={layout.page}>
      <div data-converter className={layout.card}>
        <div className={layout.boxes}>
          <UnitBox name="Kilograms" dot="bg-amber" copyLabel="Copy kilograms" note={kg === undefined ? "For example 70 or 2.5" : `${writeResult(kg * 1000)} grams`} {...field("kg")} />
          <SwapLink to="/tools/unit-converters/lbs-to-kg/" name="LBS to KG" hash={hash} />
          <UnitBox
            name="Pounds"
            dot="bg-primary"
            copyLabel="Copy pounds"
            note={
              kg === undefined ? (
                <>
                  For example 150
                  {/* The number keys of a phone have no letters. */}
                  <span className="pointer-coarse:hidden"> or 7 lb 8 oz</span>
                </>
              ) : (
                poundsAndOunces(kg)
              )
            }
            {...field("lb")}
          />
        </div>
        <Everyday title="Everyday weights" items={everyday} chosen={(item) => kg === item.kg} onPick={(item) => pick(item.kg)} onReset={text || decimals !== "auto" ? reset : undefined} />
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="How it is worked out">
            <WorkingOut kg={kg} from={box} decimals={decimals} />
          </Setting>
          <Setting title="In other units">
            <dl className="-my-3">
              <Row name="Ounces" value={kg === undefined ? "–" : `${writeResult((kg / KG_PER_LB) * 16, decimals)} oz`} />
              <Row name="Stone and pounds" value={kg === undefined ? "–" : stoneAndPounds(kg)} />
              {kg !== undefined && kg / KG_PER_LB >= 1000 && <Row name="US tons" value={`${writeResult(kg / KG_PER_LB / 2000, decimals)} tons`} />}
            </dl>
          </Setting>
          <Setting title="Decimals">
            <Segmented<Decimals> label="Decimals" value={decimals} onChange={setDecimals} options={decimalOptions} />
          </Setting>
          <Setting title="Send this weight">
            <CopyLink thing="weight" hash={hash} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <WeightTable unit="kg" lists={lists} chosen={kg} onPick={pick} />
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}
