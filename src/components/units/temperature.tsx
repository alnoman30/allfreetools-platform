"use client";

import { useState } from "react";

import { Segmented, Setting } from "@/components/image/fields";
import { ColumnConverter } from "@/components/units/column-converter";
import { CopyLink, decimalOptions, Everyday, Figure, InYourHead, layout, Row, Sum, SwapLink, UnitBox } from "@/components/units/parts";
import { QuickTable, type QuickList } from "@/components/units/quick-table";
import { makeAxis, Scale, type ScaleRange } from "@/components/units/scale";
import { writeEntry, type Decimals } from "@/lib/units/number";
import {
  COLDEST,
  fromScale,
  onScale,
  ovenDial,
  readTemperature,
  scaleName,
  symbol,
  temperatureFromHash,
  temperatureToHash,
  toKelvin,
  writeDegrees,
  type Scale as Degrees,
  type TemperatureEntry,
} from "@/lib/units/temperature";
import { useHash } from "@/lib/use-hash";

const range = (from: number, to: number, step = 1) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, index) => Number((from + index * step).toFixed(1)));

/** The answer for a row of a table, for a value on the scale of the page. */
const answer = (value: number, from: Degrees, decimals: Decimals) => {
  const to = from === "c" ? "f" : "c";
  return `${writeDegrees(onScale(fromScale(value, from), to), decimals)} ${symbol[to]}`;
};

const oven = (from: Degrees, values: number[], ends: string): QuickList => ({
  value: "oven",
  label: "Oven",
  caption: `Oven temperatures from ${ends}, and the closest step on the dial`,
  values,
  wide: [0, values.length],
  phone: [0, 12],
  more: "Show all oven temperatures",
  heads: [scaleName[from === "c" ? "f" : "c"], "On the dial"],
  row: (value) => [answer(value, from, "0"), `${ovenDial(fromScale(value, from), from === "c" ? "f" : "c")?.dial ?? ""}`],
  columns: "grid-cols-[4rem_1fr_1.4fr] sm:grid-cols-[3.75rem_1fr_6.75rem]",
});

interface Page {
  swap: string;
  example: string;
  everyday: { name: string; at: number }[];
  lists: readonly QuickList[];
  placeholder: string;
  ovenTitle: string;
  ovenHint: string;
}

const pages: Record<Degrees, Page> = {
  c: {
    swap: "/tools/unit-converters/fahrenheit-to-celsius/",
    example: "For example 20 or -4.5",
    everyday: [
      { name: "Freezing", at: 0 },
      { name: "Room", at: 20 },
      { name: "Body", at: 37 },
      { name: "Boiling", at: 100 },
      { name: "Oven", at: 180 },
    ],
    lists: [
      {
        value: "weather",
        label: "Weather",
        caption: "Celsius to Fahrenheit, -40 to 50 degrees",
        values: [-40, -35, -30, -25, ...range(-20, 45), 50],
        wide: [24, 48],
        phone: [36, 48],
        more: "Show -40 to 50 °C",
        heads: ["Fahrenheit"],
        row: (value) => [answer(value, "c", "1")],
      },
      oven("c", range(100, 280, 10), "100 to 280 °C"),
      {
        value: "body",
        label: "Body",
        caption: "Body temperature from 35 to 42 °C in Fahrenheit",
        values: range(35, 42, 0.1),
        wide: [12, 36],
        phone: [15, 27],
        more: "Show every tenth from 35 to 42 °C",
        heads: ["Fahrenheit"],
        row: (value) => [answer(value, "c", "1")],
      },
    ],
    placeholder: "20\n-4.5\n37.2",
    ovenTitle: "On an American oven",
    ovenHint: "For oven temperatures from 95 to 285 °C.",
  },
  f: {
    swap: "/tools/unit-converters/celsius-to-fahrenheit/",
    example: "For example 98.6 or -10",
    everyday: [
      { name: "Freezing", at: 32 },
      { name: "Room", at: 70 },
      { name: "Body", at: 98.6 },
      { name: "Boiling", at: 212 },
      { name: "Oven", at: 350 },
    ],
    lists: [
      {
        value: "weather",
        label: "Weather",
        caption: "Fahrenheit to Celsius, -40 to 120 degrees",
        values: [-40, -30, -20, -10, -5, ...range(0, 110), 115, 120],
        wide: [65, 89],
        phone: [70, 82],
        more: "Show -40 to 120 °F",
        heads: ["Celsius"],
        row: (value) => [answer(value, "f", "1")],
      },
      oven("f", range(200, 550, 25), "200 to 550 °F"),
      {
        value: "body",
        label: "Body",
        caption: "Body temperature from 95 to 107 °F in Celsius",
        values: range(95, 107, 0.2),
        wide: [10, 34],
        phone: [15, 27],
        more: "Show 95 to 107 °F",
        heads: ["Celsius"],
        row: (value) => [answer(value, "f", "1")],
      },
    ],
    placeholder: "68\n14\n98.6",
    ovenTitle: "On an oven in Celsius",
    ovenHint: "For oven temperatures from 200 to 550 °F.",
  },
};

/** Ends of the thermometer on the scale of the page, and the marks of both sides. The first one that fits is used. */
const thermometers: Record<Degrees, readonly { ends: readonly [number, number]; c: readonly number[]; f: readonly number[]; step: number; kitchen?: boolean }[]> = {
  c: [
    { ends: [-20, 110], c: [20, 10, 2], f: [40, 20, 4], step: 1 },
    { ends: [0, 300], c: [50, 10], f: [100, 50, 10], step: 5, kitchen: true },
    { ends: [-100, 60], c: [20, 10, 2], f: [40, 20, 4], step: 1 },
    { ends: [-280, 100], c: [50, 10], f: [100, 50, 10], step: 1 },
    { ends: [0, 1000], c: [200, 100, 20], f: [400, 200, 50], step: 10 },
  ],
  f: [
    { ends: [-5, 230], c: [20, 10, 2], f: [50, 10, 5], step: 1 },
    { ends: [0, 600], c: [50, 10], f: [100, 50, 10], step: 5, kitchen: true },
    { ends: [-150, 140], c: [20, 10, 2], f: [50, 10, 5], step: 1 },
    { ends: [-480, 200], c: [50, 10], f: [100, 50, 10], step: 1 },
    { ends: [0, 2000], c: [200, 100, 20], f: [400, 200, 50], step: 10 },
  ],
};
const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });
const mark = (value: number) => (Math.abs(value) >= 10_000 ? compact.format(value) : writeDegrees(value));

function thermometerFor(celsius: number | undefined, page: Degrees): ScaleRange {
  const value = celsius === undefined ? undefined : onScale(celsius, page);
  const all = thermometers[page];
  const fit = value === undefined ? all[0] : all.find(({ ends: [low, high] }) => value >= low && value <= high);
  // Hotter than any of them: the last one, ten times as long, or a hundred times.
  const power = fit ? 1 : 10 ** Math.ceil(Math.log10(value! / all[all.length - 1].ends[1]));
  const { ends, c, f, step, kitchen } = fit ?? all[all.length - 1];
  const [min, max] = ends.map((end) => fromScale(end * power, page));
  const axis = (scale: Degrees) =>
    makeAxis({ min, max, unit: symbol[scale], steps: (scale === "c" ? c : f).map((size) => size * power), write: mark, toBase: (degrees) => fromScale(degrees, scale), fromBase: (base) => onScale(base, scale) });
  const other = page === "c" ? "f" : "c";
  return {
    min,
    max,
    step: step * power,
    top: axis(page),
    bottom: axis(other),
    marks: power > 1 ? [] : kitchen ? [{ at: 100, text: "Boiling" }, { at: 180, text: "Baking" }, { at: 250, text: "Pizza" }] : [{ at: 0, text: "Freezing" }, { at: page === "c" ? 20 : 21.1, text: "Room", wide: true }, { at: 37, text: "Body" }, { at: 100, text: "Boiling" }].filter(({ at }) => at > min && at < max && (max - min < 200 || at === 0)),
  };
}

/** Something to picture a temperature by. Every line holds for anything colder than its number. */
const pictures: readonly [below: number, text: string][] = [
  [-30, "Colder than a freezer"],
  [-10, "A freezer, or a hard winter day"],
  [0, "Below freezing"],
  [10, "A cold day"],
  [18, "A cool day"],
  [25, "Room temperature"],
  [30, "A warm day"],
  [35, "A hot day"],
  [42.1, "In the range of body temperature"],
  [60, "Hotter than a hot bath"],
  [100, "Hot tea or coffee"],
  [140, "Above boiling"],
  [165, "A low oven"],
  [205, "A medium oven"],
  [290, "A hot oven"],
  [600, "Hotter than an oven at home gets"],
];
function picture(celsius: number) {
  if (celsius <= COLDEST) return "Absolute zero, the coldest there is";
  if (celsius === -40) return "The same number on both scales";
  if (celsius === 0) return "Water freezes";
  if (celsius === 100) return "Water boils at sea level";
  return pictures.find(([below]) => celsius < below)?.[1] ?? "Hot enough to glow";
}

/** Celsius and Fahrenheit, both ways. The box that was typed in leads, the other one follows. */
function TemperatureConverter({ aside, from }: { aside: React.ReactNode; from: Degrees }) {
  const page = pages[from];
  const to = from === "c" ? "f" : "c";
  const START: TemperatureEntry = { box: from, text: "" };
  const shared = temperatureFromHash(useHash());
  const [own, setOwn] = useState<TemperatureEntry>();
  const [decimals, setDecimals] = useState<Decimals>("auto");
  const { box, text } = own ?? shared ?? START;
  const { celsius, problem } = readTemperature(text, box);

  const hash = celsius === undefined ? undefined : temperatureToHash(celsius, box);
  const chosen = celsius === undefined ? undefined : onScale(celsius, from);
  const pick = (value: number) => setOwn({ box: from, text: writeEntry(value) });
  const dial = celsius === undefined ? undefined : ovenDial(celsius, to);
  /** For the row about a rise: a change has no 32 in it. */
  const rise = celsius === undefined ? undefined : Math.abs(onScale(celsius, box));
  const other = box === "c" ? "f" : "c";

  function field(scale: Degrees) {
    const leads = scale === box;
    const value = leads ? text : celsius === undefined ? "" : writeDegrees(onScale(celsius, scale), decimals);
    return {
      name: scaleName[scale],
      copyLabel: `Copy ${scaleName[scale]}`,
      parts: [{ unit: symbol[scale], value, onChange: (next: string) => setOwn({ box: scale, text: next }) }],
      problem: leads ? problem : undefined,
      copyText: value && `${value} ${symbol[scale]}`,
      // "98,6" becomes 98.6, and "300 K" the number that it stands for.
      onBlur: () => leads && celsius !== undefined && setOwn({ box, text: writeEntry(onScale(celsius, scale)) }),
      onSign: () => setOwn({ box: scale, text: /^\s*[-−–]/.test(value) ? value.replace(/^\s*[-−–]\s*/, "") : `-${value.trim()}` }),
      result: scale === to,
    };
  }

  return (
    <div className={layout.page}>
      <div data-converter className={layout.card}>
        <div className={layout.boxes}>
          <UnitBox dot="bg-amber" note={celsius === undefined ? page.example : picture(celsius)} {...field(from)} />
          <SwapLink to={page.swap} name={`${scaleName[to]} to ${scaleName[from]}`} hash={hash} />
          <UnitBox dot="bg-primary" note={celsius === undefined ? "The answer appears here" : `${writeDegrees(toKelvin(celsius))} kelvin`} {...field(to)} />
        </div>
        <Scale
          label={`Thermometer in ${scaleName[from]} and ${scaleName[to]}`}
          hint="Drag along the thermometer to set a temperature"
          rangeFor={(value) => thermometerFor(value, from)}
          measure={{ toBase: (value) => fromScale(value, from), fromBase: (base) => onScale(base, from) }}
          value={celsius}
          spoken={celsius === undefined ? "No temperature yet" : `${writeDegrees(onScale(celsius, from))} degrees ${scaleName[from]}, ${writeDegrees(onScale(celsius, to))} degrees ${scaleName[to]}`}
          onChange={(next) => setOwn({ box: from, text: writeEntry(Number(onScale(Math.max(COLDEST, next), from).toFixed(4))) })}
          className="bg-brand-tint/60"
          fill="bg-brand-line/20"
        />
        <Everyday
          title="Everyday temperatures"
          items={page.everyday.map((item) => ({ ...item, label: `${item.at} ${symbol[from]}` }))}
          chosen={(item) => chosen === item.at}
          onPick={(item) => pick(item.at)}
          onReset={
            text || decimals !== "auto"
              ? () => {
                  setOwn(START);
                  setDecimals("auto");
                }
              : undefined
          }
        />
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="How it is worked out">
            <WorkingOut celsius={celsius} from={box} decimals={decimals} />
          </Setting>
          <Setting title={page.ovenTitle} hint={dial ? undefined : page.ovenHint}>
            <dl className="-my-3">
              <Row name="Set the dial to" value={dial?.dial ?? "–"} />
              <Row name="With a fan" value={dial?.fan ?? "–"} />
              <Row name="Gas mark" value={dial?.gas ?? "–"} />
            </dl>
          </Setting>
          <Setting title="Also good to know">
            <dl className="-my-3">
              <Row name="Kelvin" value={celsius === undefined ? "–" : `${writeDegrees(toKelvin(celsius), decimals)} K`} />
              <Row
                name={rise === undefined ? "A rise by as much" : `A rise of ${writeDegrees(rise)} ${symbol[box]}`}
                value={rise === undefined ? "–" : `${writeDegrees(box === "c" ? rise * 1.8 : rise / 1.8, decimals)} ${symbol[other]}`}
              />
            </dl>
          </Setting>
          <Setting title="Decimals">
            <Segmented<Decimals> label="Decimals" value={decimals} onChange={setDecimals} options={decimalOptions} />
          </Setting>
          <Setting title="Send this temperature">
            <CopyLink thing="temperature" hash={hash} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid gap-5 xl:gap-6">
        <QuickTable thing="temperature" name={scaleName[from]} unit={symbol[from]} lists={page.lists} chosen={chosen} onPick={pick} className="sm:w-80" />
        <ColumnConverter
          from={scaleName[from]}
          to={scaleName[to]}
          hint="Paste a column from a spreadsheet, one temperature on each line."
          placeholder={page.placeholder}
          thing="a temperature"
          read={(line) => {
            const { celsius: read, problem: wrong } = readTemperature(line, from);
            return read === undefined ? { wrong: Boolean(wrong) } : { text: writeDegrees(onScale(read, to), decimals) };
          }}
          sumUp={(lines) => {
            const mean = lines.reduce((sum, line) => sum + (readTemperature(line, from).celsius ?? 0), 0) / lines.length;
            return `${lines.length.toLocaleString("en-US")} ${lines.length === 1 ? "temperature" : "temperatures"}, ${writeDegrees(onScale(mean, to), decimals)} ${symbol[to]} on average.`;
          }}
        />
      </div>
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

function WorkingOut({ celsius, from, decimals }: { celsius?: number; from: Degrees; decimals: Decimals }) {
  const amount = celsius === undefined ? 0 : onScale(celsius, from);
  const show = (value: number) => <Figure>{writeDegrees(value)}</Figure>;
  return (
    <>
      <Sum>
        {celsius === undefined ? (
          <p className="font-normal text-muted-foreground">Type a temperature to see the sum.</p>
        ) : from === "c" ? (
          <p>
            {writeEntry(amount)} <span className="font-normal text-muted-foreground">× 1.8 + 32 =</span> {writeDegrees(onScale(celsius, "f"), decimals)} °F
          </p>
        ) : (
          <p>
            <span className="font-normal text-muted-foreground">(</span>
            {writeEntry(amount)} <span className="font-normal text-muted-foreground">− 32) ÷ 1.8 =</span> {writeDegrees(celsius, decimals)} °C
          </p>
        )}
      </Sum>
      <InYourHead>
        {from === "c" ? (
          celsius === undefined ? (
            "Double the Celsius, take off a tenth of that, then add 32."
          ) : (
            <>
              Double it: {show(amount * 2)}. Take off a tenth of that: {show(amount * 1.8)}. Add 32: {show(amount * 1.8 + 32)}&nbsp;°F.
            </>
          )
        ) : celsius === undefined ? (
          "Take off 32, halve what is left, then add a tenth of that."
        ) : (
          <>
            Take off 32: {show(amount - 32)}. Halve it: {show((amount - 32) / 2)}. Add a tenth of that: about {show((amount - 32) * 0.55)}&nbsp;°C.
          </>
        )}
      </InYourHead>
    </>
  );
}

export const CelsiusToFahrenheit = ({ aside }: { aside: React.ReactNode }) => <TemperatureConverter aside={aside} from="c" />;
export const FahrenheitToCelsius = ({ aside }: { aside: React.ReactNode }) => <TemperatureConverter aside={aside} from="f" />;
