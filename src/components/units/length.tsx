"use client";

import { useState } from "react";

import { Segmented, Setting } from "@/components/image/fields";
import { ColumnConverter } from "@/components/units/column-converter";
import { CopyLink, decimalOptions, Everyday, Figure, InYourHead, layout, Row, Sum, SwapButton, UnitBox } from "@/components/units/parts";
import { QuickTable, type QuickList } from "@/components/units/quick-table";
import { makeAxis, Scale, type ScaleRange } from "@/components/units/scale";
import {
  feetAndInches,
  fromLength,
  lengthFromHash,
  lengthToHash,
  MM_PER_INCH,
  readLength,
  readSize,
  toFraction,
  toLength,
  writeLength,
  writeTyped,
  type LengthEntry,
  type LengthUnit,
  type Metric,
  type Parts,
} from "@/lib/units/length";
import { writeResult, type Decimals } from "@/lib/units/number";
import { useHash } from "@/lib/use-hash";

const partOptions = [
  { value: "8", label: "1/8" },
  { value: "16", label: "1/16" },
  { value: "32", label: "1/32" },
  { value: "64", label: "1/64" },
] as const;

const range = (from: number, to: number, step = 1) => Array.from({ length: Math.round((to - from) / step) + 1 }, (_, index) => from + index * step);

/** The inch size that is closest to a metric wrench, which come in steps of 1/16. */
function closestWrench(mm: number): [string, string] {
  const { text, off } = toFraction(mm, 16);
  return [`${text} in`, off ? `${writeResult(Math.abs(off), "2")} mm ${off < 0 ? "smaller" : "larger"}` : "The same"];
}

interface Page {
  name: string;
  /** The marks that people with this unit usually work with. */
  parts: Parts;
  example: string;
  everyday: { name: string; at: number }[];
  lists: readonly QuickList[];
  /** The same length in the other metric units. */
  note: (mm: number) => string;
  placeholder: string;
}

const pages: Record<Metric, Page> = {
  mm: {
    name: "Millimeters",
    parts: 64,
    example: "For example 10 or 2.5",
    everyday: [
      { name: "Pencil lead", at: 0.7 },
      { name: "Wrench", at: 10 },
      { name: "Camera film", at: 35 },
      { name: "A4 width", at: 210 },
    ],
    lists: [
      {
        value: "all",
        label: "0.1 to 1,000 mm",
        caption: "Millimeters to inches, 0.1 to 1,000 mm, with the closest fraction",
        values: [0.1, 0.5, ...range(1, 30), 32, 35, 38, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 125, 130, 140, 150, 160, 170, 180, 190, 200, 210, 220, 230, 240, 250, 275, 297, 300, 400, 500, 1000],
        wide: [0, 24],
        phone: [0, 12],
        more: "Show up to 1,000 mm",
        heads: ["Inches", "Closest 1/64 inch"],
        row: (mm) => [`${toLength(mm, "in").toFixed(4)} in`, `${toFraction(mm, 64).text} in`],
        columns: "grid-cols-[4.5rem_1fr_1fr] sm:grid-cols-[4rem_1fr_5.5rem]",
      },
      {
        value: "wrench",
        label: "Wrenches",
        caption: "Metric wrenches from 4 to 32 mm and the closest size in inches",
        values: [4, 5, 5.5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 27, 30, 32],
        wide: [0, 24],
        phone: [0, 12],
        more: "Show up to 32 mm",
        heads: ["Closest size in inches", "Difference"],
        row: closestWrench,
        columns: "grid-cols-[4rem_1fr_1.2fr] sm:grid-cols-[3.75rem_1fr_7.25rem]",
      },
    ],
    note: (mm) => (mm >= 1000 ? `${writeResult(mm / 1000)} m` : `${writeResult(mm / 10)} cm`),
    placeholder: "10\n12.7\n210 x 297",
  },
  cm: {
    name: "Centimeters",
    parts: 16,
    example: "For example 30 or 2.5",
    everyday: [
      { name: "Bank card", at: 8.56 },
      { name: "A4 length", at: 29.7 },
      { name: "Ruler", at: 30 },
      { name: "Meter", at: 100 },
      { name: "Adult", at: 170 },
    ],
    lists: [
      {
        value: "all",
        label: "1 to 200 cm",
        caption: "Centimeters to inches, 1 to 200 cm, with the closest fraction",
        values: [...range(1, 20), 22, 25, 28, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 100, 110, 120, 125, 130, 140, 150, 160, 170, 180, 190, 200],
        wide: [0, 24],
        phone: [0, 12],
        more: "Show up to 200 cm",
        heads: ["Inches", "Closest 1/16 inch"],
        row: (cm) => [`${writeLength(cm * 10, "in", "2")} in`, `${toFraction(cm * 10, 16).text} in`],
      },
      {
        value: "height",
        label: "Height",
        caption: "Body height in centimeters, feet and inches, 140 to 210 cm",
        values: range(140, 210),
        wide: [15, 39],
        phone: [20, 32],
        more: "Show every centimeter from 140 to 210",
        heads: ["Feet and inches", "Inches"],
        row: (cm) => [feetAndInches(cm * 10), `${writeLength(cm * 10, "in", "1")} in`],
      },
    ],
    note: (mm) => (mm >= 1000 ? `${writeResult(mm / 1000)} m` : `${writeResult(mm)} mm`),
    placeholder: "30\n8.5\n30 x 20 x 10",
  },
};

/** Rulers of different lengths: the end in millimeters, the marks of both sides, and the step for dragging. */
const rulers: readonly [end: number, metric: readonly number[], inches: readonly number[], step: number][] = [
  [10, [1, 0.5, 0.1], [1 / 8, 1 / 16, 1 / 32, 1 / 64], 0.1],
  [20, [2, 1, 0.5], [1 / 4, 1 / 8, 1 / 16, 1 / 32], 0.5],
  [50, [5, 1], [1 / 2, 1 / 4, 1 / 8, 1 / 16], 0.5],
  [100, [10, 5, 1], [1, 1 / 2, 1 / 4, 1 / 8, 1 / 16], 1],
  [200, [20, 10, 2], [1, 1 / 2, 1 / 4, 1 / 8], 1],
  [300, [50, 10, 5], [1, 1 / 2, 1 / 4], 1],
  [500, [50, 10], [2, 1, 1 / 2], 5],
  [1000, [100, 50, 10], [6, 3, 1], 10],
  [2000, [200, 100, 20], [12, 6, 2], 10],
  [3000, [500, 100, 50], [12, 6, 3], 10],
  [5000, [500, 100], [24, 12, 6], 50],
  [10_000, [1000, 500, 100], [48, 24, 12], 100],
];
const compact = new Intl.NumberFormat("en-US", { notation: "compact" });
const mark = (value: number) => (value >= 10_000 ? compact.format(value) : writeResult(value));

/** A ruler that is a little longer than what it measures. */
function rulerFor(mm: number | undefined, metric: Metric): ScaleRange {
  const length = mm ?? (metric === "mm" ? 80 : 250);
  const known = rulers.find(([end]) => length <= end * 0.95);
  // Beyond ten meters, every ruler looks like the one of ten meters.
  const power = known ? 1 : 10 ** Math.ceil(Math.log10(length / 9_500));
  const [end, steps, inches, step] = known ?? rulers[rulers.length - 1];
  const max = end * power;
  const size = metric === "mm" ? 1 : 10;
  return {
    min: 0,
    max,
    step: (step * power) / size,
    top: makeAxis({ min: 0, max, unit: metric, steps: steps.map((mark) => (mark * power) / size), write: mark, toBase: (value) => value * size, fromBase: (base) => base / size }),
    bottom: makeAxis({
      min: 0,
      max,
      unit: "in",
      // 48 inches times ten is an odd number to read, 50 is not.
      steps: power === 1 ? inches : [50, 10].map((mark) => mark * power),
      write: (value) => (value < 1 ? toFraction(value * MM_PER_INCH, 64).text : mark(value)),
      toBase: (value) => value * MM_PER_INCH,
      fromBase: (base) => base / MM_PER_INCH,
    }),
  };
}

/** Millimeters or centimeters and inches, both ways. The box that was typed in leads, the other one follows. */
function LengthConverter({ aside, metric }: { aside: React.ReactNode; metric: Metric }) {
  const page = pages[metric];
  const START: LengthEntry = { box: metric, text: "" };
  const shared = lengthFromHash(useHash(), metric);
  const [own, setOwn] = useState<LengthEntry>();
  const [decimals, setDecimals] = useState<Decimals>("auto");
  const [parts, setParts] = useState<Parts>(page.parts);
  /** Inches on the left. */
  const [swapped, setSwapped] = useState(false);
  const { box, text } = own ?? shared ?? START;
  const { mm, problem } = readLength(text, box);

  const fraction = mm === undefined ? undefined : toFraction(mm, parts);
  const hash = mm === undefined ? undefined : lengthToHash(mm, box);
  const chosen = mm === undefined ? undefined : Number(toLength(mm, metric).toPrecision(12));
  const pick = (amount: number) => setOwn({ box: metric, text: writeTyped(fromLength(amount, metric), metric) });

  function field(unit: LengthUnit) {
    const leads = unit === box;
    const value = leads ? text : mm === undefined ? "" : writeLength(mm, unit, decimals);
    return {
      parts: [{ unit, value, onChange: (next: string) => setOwn({ box: unit, text: next }) }],
      problem: leads ? problem : undefined,
      copyText: value && (leads && mm !== undefined ? `${writeTyped(mm, unit)} ${unit}` : `${value} ${unit}`),
      // "1 3/8" becomes 1.375, and "5 ft 10" the inches that it stands for.
      onBlur: () => leads && mm !== undefined && setOwn({ box, text: writeTyped(mm, unit) }),
      result: unit === (swapped ? metric : "in"),
    };
  }

  const boxes = [
    <UnitBox key={metric} name={page.name} dot="bg-amber" copyLabel={`Copy ${page.name.toLowerCase()}`} note={mm === undefined ? (swapped ? "The answer appears here" : page.example) : page.note(mm)} {...field(metric)} />,
    <UnitBox
      key="in"
      name="Inches"
      dot="bg-primary"
      copyLabel="Copy inches"
      note={
        mm === undefined ? (
          <>
            For example 2.5
            {/* The number keys of a phone have no letters and no slash. */}
            <span className="pointer-coarse:hidden">, 1 3/8 or 5 ft 10</span>
          </>
        ) : (
          `${fraction!.off ? "Close to" : "Exactly"} ${fraction!.text} in${mm >= MM_PER_INCH * 12 ? `, or ${feetAndInches(mm)}` : ""}`
        )
      }
      {...field("in")}
    />,
  ];

  return (
    <div className={layout.page}>
      <div data-converter className={layout.card}>
        <div className={layout.boxes}>
          {boxes[swapped ? 1 : 0]}
          <SwapButton name="Swap the boxes" onClick={() => setSwapped(!swapped)} />
          {boxes[swapped ? 0 : 1]}
        </div>
        <Scale
          label={`Ruler in ${page.name.toLowerCase()} and inches`}
          hint="Drag along the ruler to set a length"
          rangeFor={(value) => rulerFor(value, metric)}
          measure={{ toBase: (value) => fromLength(value, metric), fromBase: (base) => toLength(base, metric) }}
          value={mm}
          spoken={mm === undefined ? "No length yet" : `${writeTyped(mm, metric)} ${page.name.toLowerCase()}, ${writeLength(mm, "in")} inches`}
          onChange={(next) => setOwn({ box: metric, text: writeTyped(next, metric) })}
          className="bg-amber/10"
          fill="bg-amber/35"
        />
        <Everyday
          title="Everyday lengths"
          items={page.everyday.map((item) => ({ ...item, label: `${item.at} ${metric}` }))}
          chosen={(item) => chosen === item.at}
          onPick={(item) => pick(item.at)}
          onReset={
            text || decimals !== "auto" || parts !== page.parts || swapped
              ? () => {
                  setOwn(START);
                  setDecimals("auto");
                  setParts(page.parts);
                  setSwapped(false);
                }
              : undefined
          }
        />
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="How it is worked out">
            <WorkingOut mm={mm} metric={metric} from={box} decimals={decimals} />
          </Setting>
          <Setting title="On a tape measure">
            <p aria-live="polite" className="text-h3 font-semibold tabular-nums">
              {fraction ? `${fraction.text} in` : "–"}
            </p>
            <p className="mt-0.5 mb-3 text-sm text-muted-foreground tabular-nums">
              {!fraction ? "The closest mark, as a fraction." : fraction.off ? `${writeResult(Math.abs(fraction.off), "2")} mm ${fraction.off < 0 ? "shorter" : "longer"} than the exact length` : "Exactly on the mark"}
            </p>
            <Segmented label="Closest mark" value={String(parts) as (typeof partOptions)[number]["value"]} onChange={(next) => setParts(Number(next) as Parts)} options={partOptions} />
          </Setting>
          <Setting title="In other units">
            <dl className="-my-3">
              <Row name="Feet and inches" value={mm === undefined ? "–" : feetAndInches(mm)} />
              {metric === "mm" ? <Row name="Thousandths of an inch" value={mm === undefined ? "–" : writeResult((mm / MM_PER_INCH) * 1000, decimals)} /> : <Row name="Yards" value={mm === undefined ? "–" : `${writeResult(mm / MM_PER_INCH / 36, decimals)} yd`} />}
              <Row name="Meters" value={mm === undefined ? "–" : `${writeResult(mm / 1000)} m`} />
            </dl>
          </Setting>
          <Setting title="Decimals">
            <Segmented<Decimals> label="Decimals" value={decimals} onChange={setDecimals} options={decimalOptions} />
          </Setting>
          <Setting title="Send this length">
            <CopyLink thing="length" hash={hash} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid gap-5 xl:gap-6">
        <QuickTable thing="length" name={page.name} unit={metric} lists={page.lists} chosen={chosen} onPick={pick} />
        <ColumnConverter
          from={page.name}
          to="Inches"
          hint="Paste a column from a spreadsheet, or sizes such as 30 x 20 x 10."
          placeholder={page.placeholder}
          thing="a length"
          read={(line) => {
            const { all, problem } = readSize(line, metric);
            return all ? { text: all.map((part) => writeLength(part, "in", decimals)).join(" x ") } : { wrong: Boolean(problem) };
          }}
          sumUp={(lines) => `${lines.length.toLocaleString("en-US")} ${lines.length === 1 ? "line" : "lines"} converted.`}
        />
      </div>
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

function WorkingOut({ mm, metric, from, decimals }: { mm?: number; metric: Metric; from: LengthUnit; decimals: Decimals }) {
  const inch = metric === "mm" ? 25.4 : 2.54;
  const toInches = from !== "in";
  const amount = mm === undefined ? 0 : toLength(mm, from);
  const about = (factor: number) => <Figure>{writeResult(amount * factor)}</Figure>;
  const to = toInches ? "in" : metric;
  return (
    <>
      <Sum>
        {mm === undefined ? (
          <p className="font-normal text-muted-foreground">Type a length to see the sum.</p>
        ) : (
          <p>
            {writeTyped(mm, from)} {from}{" "}
            <span className="font-normal text-muted-foreground">
              {toInches ? "÷" : "×"} {inch} =
            </span>{" "}
            {writeLength(mm, to, decimals)} {to}
          </p>
        )}
      </Sum>
      <InYourHead>
        {toInches && metric === "cm" && (amount ? <>Times 4: {about(4)}. Move the point one place: about {about(0.4)}&nbsp;in.</> : "Take the centimeters times 4, then move the point one place to the left.")}
        {toInches && metric === "mm" && (amount ? <>Times 4: {about(4)}. Move the point two places: about {about(0.04)}&nbsp;in.</> : "Take the millimeters times 4, then move the point two places to the left.")}
        {!toInches && metric === "cm" && (amount ? <>Double it: {about(2)}. Add half of the inches: {about(0.5)}. That makes about {about(2.5)}&nbsp;cm.</> : "Double the inches, then add half of them to get centimeters.")}
        {!toInches && metric === "mm" && (amount ? <>Times 100: {about(100)}. Take a quarter of that: about {about(25)}&nbsp;mm.</> : "Take the inches times 100, then a quarter of that to get millimeters.")}
      </InYourHead>
    </>
  );
}

export const MmToInches = ({ aside }: { aside: React.ReactNode }) => <LengthConverter aside={aside} metric="mm" />;
export const CmToInches = ({ aside }: { aside: React.ReactNode }) => <LengthConverter aside={aside} metric="cm" />;
