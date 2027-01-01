"use client";

import { useId, useState } from "react";

import { Segmented, Setting } from "@/components/image/fields";
import { cell, cellHead, MoreRows, Panel } from "@/components/money/parts";
import { ColumnConverter } from "@/components/units/column-converter";
import { CopyButton, CopyLink, Everyday, layout, SwapButton } from "@/components/units/parts";
import { QuickTable, type QuickList } from "@/components/units/quick-table";
import { addPlaces, doubleAndAdd, entryFromHash, entryToHash, halve, inBase, inGroups, readBinary, readEntry, signed, signedRange, widths, writeBinary, writeDecimal, type Entry, type Side, type Value, type Width } from "@/lib/code/bases";
import { useHash } from "@/lib/use-hash";
import { cn } from "@/lib/utils";

const START: Entry = { side: "binary", text: "" };
const names: Record<Side, string> = { binary: "Binary", decimal: "Decimal" };
const examples = [
  { name: "1010", label: "10" },
  { name: "0100 0001", label: "65" },
  { name: "1111 1111", label: "255" },
  { name: "101.101", label: "5.625" },
] as const;

const upTo = (count: number) => Array.from({ length: count }, (_, index) => index);
const binaryOf = (value: number) => inGroups(value.toString(2).padStart(value < 16 ? 4 : 8, "0"));
const hexOf = (value: number) => value.toString(16).toUpperCase().padStart(2, "0");
const lists: readonly QuickList[] = [
  {
    value: "bytes",
    label: "0 to 255",
    caption: "Binary numbers from 0 to 255 in decimal and hex",
    values: upTo(256),
    wide: [0, 33],
    phone: [0, 17],
    more: "Show 0 to 255",
    heads: ["Decimal", "Hex"],
    row: (value) => [String(value), hexOf(value)],
    columns: "grid-cols-[6rem_1fr_3.5rem]",
  },
  {
    value: "powers",
    label: "Powers of 2",
    caption: "One place more doubles the number: the powers of 2 up to 2 to the 20th",
    values: upTo(21).map((power) => 2 ** power),
    wide: [0, 21],
    phone: [0, 12],
    more: "Show all powers",
    heads: ["Decimal"],
    row: (value) => [value.toLocaleString("en-US")],
    columns: "grid-cols-[auto_1fr]",
  },
  {
    value: "masks",
    label: "Masks",
    caption: "The numbers in a subnet mask, with the ones they begin with",
    values: [0, 128, 192, 224, 240, 248, 252, 254, 255],
    wide: [0, 9],
    phone: [0, 9],
    more: "",
    heads: ["Decimal", "Ones"],
    row: (value) => [String(value), String(value.toString(2).replaceAll("0", "").length)],
    columns: "grid-cols-[6rem_1fr_3.5rem]",
  },
];

/** Binary and decimal, both ways. The box that was typed in leads, the other one follows. */
export function BinaryToDecimal() {
  const shared = entryFromHash(useHash());
  const [own, setOwn] = useState<Entry>();
  const [swapped, setSwapped] = useState(false);
  const [width, setWidth] = useState<Width>();
  const entry = own ?? shared ?? START;
  const { value, problem } = readEntry(entry);
  const result: Side = swapped ? "binary" : "decimal";

  const set = (next: Entry) => {
    setOwn(next);
    setWidth(undefined);
  };

  function box(side: Side) {
    const leads = side === entry.side;
    const text = leads ? entry.text : value ? (side === "binary" ? writeBinary(value) : writeDecimal(value.decimal)) : "";
    return (
      <NumberBox
        key={side}
        name={names[side]}
        dot={side === "binary" ? "bg-amber" : "bg-primary"}
        text={text}
        result={side === result}
        problem={leads ? problem : undefined}
        note={noteFor(side, value, side === result)}
        copyText={value && (side === "binary" ? writeBinary(value, true, leads ? value.digits : undefined) : value.decimal)}
        onChange={(next) => set({ side, text: next })}
        onBlur={() => leads && value && setOwn({ side, text: side === "binary" ? writeBinary(value, false, value.digits) : writeDecimal(value.decimal) })}
      />
    );
  }

  return (
    <div className={layout.page}>
      <div data-converter className={layout.card}>
        <div className={layout.boxes}>
          {box(swapped ? "decimal" : "binary")}
          <SwapButton name="Swap the boxes" onClick={() => setSwapped(!swapped)} />
          {box(swapped ? "binary" : "decimal")}
        </div>
        <Places value={value} onChange={(text) => set({ side: "binary", text })} />
        <Everyday
          title="Examples"
          items={examples}
          chosen={(item) => value !== undefined && !value.negative && value.decimal === item.label}
          onPick={(item) => set({ side: "binary", text: item.name })}
          onReset={
            entry.text || swapped
              ? () => {
                  set(START);
                  setSwapped(false);
                }
              : undefined
          }
        />
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="The same number">
            <dl className="-my-3">
              <Other name="Hex" value={value && inBase(value, 16)} />
              <Other name="Octal" value={value && inBase(value, 8)} />
            </dl>
          </Setting>
          <Setting title="With a sign (two’s complement)">
            <SignedValue value={value} side={entry.side} width={width} onWidth={setWidth} />
          </Setting>
          <Setting title="Send this number">
            <CopyLink thing="number" hash={value && entryToHash(entry.side, value)} />
          </Setting>
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-5 xl:gap-6">
        <Steps value={value} side={entry.side} />
        <QuickTable thing="number" name="Binary" write={binaryOf} lists={lists} chosen={value && !value.negative && !value.fraction && value.whole < 2_000_000n ? Number(value.whole) : undefined} onPick={(picked) => set({ side: "binary", text: binaryOf(picked) })} className="sm:w-76" />
        <ColumnConverter
          from="Binary"
          to="Decimal"
          hint="Paste many at once, one binary number on each line."
          placeholder={"1010\n1111 0000\n101.1"}
          idle="Each answer stands next to its line."
          thing="a binary number"
          read={(line) => {
            const { value: read, problem: wrong } = readBinary(line);
            return read ? { text: writeDecimal(read.decimal) } : { wrong: Boolean(wrong) };
          }}
          sumUp={(lines) => `${lines.length.toLocaleString("en-US")} ${lines.length === 1 ? "number" : "numbers"}.`}
        />
      </div>
    </div>
  );
}

function noteFor(side: Side, value: Value | undefined, answers: boolean) {
  if (!value) return answers ? "The answer appears here" : side === "binary" ? "For example 1010 0101 or 101.1" : "For example 165 or 5.625";
  if (side === "decimal") return value.endless ? "It has no end in binary, so the other side stops after 24 places." : value.negative ? "Below zero" : value.fraction ? "Exact to the last digit" : value.whole % 2n ? "Odd, because the last digit is a 1" : "Even, because the last digit is a 0";
  const count = value.digits.length + value.fraction.length;
  return value.endless ? "This goes on forever" : `${count.toLocaleString("en-US")} ${count === 1 ? "digit" : "digits"}`;
}

/** A large number in a box that grows with it. Long ones get smaller and go on in the next line. */
function NumberBox({ name, dot, text, result, problem, note, copyText, onChange, onBlur }: { name: string; dot: string; text: string; result: boolean; problem?: string; note: string; copyText?: string; onChange: (text: string) => void; onBlur: () => void }) {
  const id = useId();
  const size = text.length <= 11 ? "text-[clamp(1.5rem,13cqw,2.625rem)] leading-tight" : text.length <= 22 ? "text-[clamp(1.25rem,7.4cqw,1.875rem)] leading-tight" : "text-lead leading-7";
  const type = cn("col-start-1 row-start-1 w-full min-w-0 font-semibold tracking-[-0.01em] break-words whitespace-pre-wrap tabular-nums", size);
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 flex items-center gap-2 text-sm leading-5 font-medium">
        <span aria-hidden className={cn("size-2.5 rounded-full", dot)} />
        {name}
      </label>
      <div className={cn("flex min-h-17 items-center rounded-control border pr-2 transition-colors duration-120 field hover:border-brand-line sm:min-h-24", result ? "bg-brand-tint" : "bg-background", problem ? "border-error" : "border-input")}>
        <div className="@container min-w-0 flex-1 self-stretch">
          <div className="grid h-full max-h-60 items-center overflow-y-auto px-4 py-2.5 md:pl-5">
            <span aria-hidden className={cn(type, "invisible")}>
              {text}
              {"\u200b"}
            </span>
            <textarea
              id={id}
              rows={1}
              inputMode={name === "Binary" ? "numeric" : "decimal"}
              autoComplete="off"
              spellCheck={false}
              value={text}
              aria-invalid={problem ? true : undefined}
              aria-describedby={`${id}-note`}
              onFocus={(event) => event.target.select()}
              onChange={(event) => onChange(event.target.value.replace(/\s*\n\s*/g, " "))}
              onKeyDown={(event) => event.key === "Enter" && event.currentTarget.blur()}
              onBlur={onBlur}
              className={cn(type, "h-full resize-none content-center self-stretch overflow-hidden bg-transparent focus-visible:outline-none")}
            />
          </div>
        </div>
        <CopyButton text={problem ? undefined : copyText} label={`Copy the ${name.toLowerCase()} number`} />
      </div>
      <div id={`${id}-note`} className="mt-2 min-h-6 text-sm leading-6 break-words text-muted-foreground tabular-nums">
        <p role="alert" className="text-error">
          {problem}
        </p>
        {!problem && <p>{note}</p>}
      </div>
    </div>
  );
}

const powers = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const power = (number: number) => `2${number < 0 ? "⁻" : ""}${String(Math.abs(number)).replace(/\d/g, (digit) => powers[Number(digit)])}`;
/** What a place is worth, short enough for a narrow tile. */
const worth = (place: number) => (place > 9 || place < -4 ? power(place) : place < 0 ? `1/${2 ** -place}` : String(2 ** place));

/** Every digit with its place below it. A tap turns a 0 into a 1 and back. */
function Places({ value, onChange }: { value?: Value; onChange: (text: string) => void }) {
  const digits = value ? value.whole.toString(2) : "0";
  const length = Math.max(8, Math.ceil(digits.length / 8) * 8);
  const fits = length <= 32 && !value?.endless && (value?.fraction.length ?? 0) <= 16;
  const whole = digits.padStart(length, "0");
  const fraction = value?.fraction ? value.fraction.padEnd(Math.ceil(value.fraction.length / 8) * 8, "0") : "";
  const all = whole + fraction;
  const ones = Array.from(all, (digit, index) => (digit === "1" ? length - 1 - index : undefined)).filter((place) => place !== undefined);

  const flip = (index: number) => {
    const next = `${all.slice(0, index)}${all[index] === "1" ? "0" : "1"}${all.slice(index + 1)}`;
    const end = next.slice(length).replace(/0+$/, "");
    // Zeros in front stay only if someone typed them.
    const start = next.slice(0, length).replace(/^0+(?=.)/, "").padStart(value?.digits.length ?? 1, "0");
    onChange(`${value?.negative ? "−" : ""}${inGroups(start)}${end && `.${end}`}`);
  };

  return (
    <section aria-labelledby="places-title" className="mt-4 rounded-panel bg-brand-tint p-4 pt-5 md:p-6">
      <h2 id="places-title" className="text-h4 font-semibold">
        Every place is worth twice the one on its right
      </h2>
      <p className="mt-0.5 text-sm text-muted-foreground">{fits ? "Tap a digit to switch it, and watch the number change." : "This number is too long for the tiles. The steps below show how it is worked out."}</p>
      {fits && (
        <>
          <div role="group" aria-label="Digits, each with the worth of its place" className="mt-5 grid grid-cols-8 gap-x-1.5 gap-y-4 sm:gap-x-2.5">
            {Array.from(all, (digit, index) => {
              const place = length - 1 - index;
              const on = digit === "1";
              return (
                <button key={place} type="button" aria-pressed={on} onClick={() => flip(index)} className={cn("group grid gap-1.5", place === -1 && "relative before:absolute before:bottom-9 before:-left-1 before:size-1.5 before:rounded-full before:bg-foreground sm:before:-left-2")}>
                  <span className={cn("grid h-12 place-items-center rounded-control border text-h3 font-semibold transition-colors duration-120 sm:h-14", on ? "border-brand bg-brand text-white" : "border-input bg-card text-tertiary group-hover:border-brand-line")}>{digit}</span>
                  <span className={cn("-mx-1 text-center text-sm leading-5 whitespace-nowrap tabular-nums max-sm:text-xs", on ? "font-semibold text-foreground" : "text-muted-foreground")}>{worth(place)}</span>
                </button>
              );
            })}
          </div>
          <p aria-live="polite" className="mt-4 min-h-7 text-h4 leading-7 font-semibold break-words tabular-nums">
            {ones.length ? (
              <>
                <span className="font-normal text-muted-foreground">
                  {value!.negative && "−("}
                  {ones.length <= 12 ? ones.map(worth).join(" + ") : `${ones.length} places with a 1`}
                  {value!.negative && ")"} ={" "}
                </span>
                {writeDecimal(value!.decimal)}
              </>
            ) : (
              <span className="font-normal text-muted-foreground">{value ? "No 1 in it, so it is 0." : "All places are 0."}</span>
            )}
          </p>
        </>
      )}
    </section>
  );
}

function Other({ name, value }: { name: string; value?: string }) {
  return (
    <div className="flex min-h-12 items-center gap-3 border-b last:border-b-0">
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="ml-auto min-w-0 py-2 text-right font-semibold break-all tabular-nums">{value ?? "–"}</dd>
      <dd className="-mr-2.5">
        <CopyButton text={value?.replace("−", "-").replace("…", "")} label={`Copy the ${name.toLowerCase()} number`} />
      </dd>
    </div>
  );
}

function SignedValue({ value, side, width, onWidth }: { value?: Value; side: Side; width?: Width; onWidth: (width: Width) => void }) {
  const own = value && signed(value, side, width);
  return (
    <>
      <Segmented<`${Width}`> label="Bits" value={own && `${own.width}`} onChange={(next) => onWidth(Number(next) as Width)} options={widths.map((size) => ({ value: `${size}` as const, label: size, name: `${size} bits` }))} />
      <dl className="mt-2">
        <Other name="Digits" value={own?.pattern && inGroups(own.pattern)} />
        <Other name="Number" value={own?.value === undefined ? undefined : writeDecimal(String(own.value))} />
      </dl>
      <p className="mt-2 text-sm text-pretty text-tertiary">
        {!value
          ? "When the first digit is the sign, 1111 1011 is not 251 but −5."
          : value.fraction
            ? "This is for whole numbers only."
            : !own
              ? "This number needs more than 64 bits."
              : own.value === undefined
                ? `It does not fit. ${own.width} bits go from ${signedRange(own.width)}.`
                : own.value < 0n
                  ? "The first digit is a 1, so the number is below zero."
                  : "The first digit is a 0, so the number is the same with a sign and without."}
      </p>
    </>
  );
}

type Way = "places" | "double" | "halve";
const SHOWN = 12;

/** The sum as it is written in a school book. */
function Steps({ value, side }: { value?: Value; side: Side }) {
  const [chosen, setWay] = useState<Way>();
  const [open, setOpen] = useState(false);
  const way = chosen ?? (side === "binary" ? "places" : "halve");
  const shown = value ?? readBinary("1010 0101").value!;
  const whole = writeBinary({ ...shown, negative: false, fraction: "", endless: false });
  const rows: readonly (readonly string[])[] =
    way === "places" ? addPlaces(shown).map(({ sum, result, total }) => [sum, result, total!]) : way === "double" ? doubleAndAdd(shown).map(({ sum, result }) => [sum, result]) : halve(shown).map(({ sum, result, rest }) => [sum, result, rest]);
  const heads = { places: ["Every 1", "Adds", "Together"], double: ["Double it, add the next digit", "Makes"], halve: ["Halve it", "Makes", "Left over"] }[way];
  const hint = {
    places: "Take the places that have a 1, and add them up.",
    double: `Go through the digits from left to right.${shown.fraction ? " This way is only for the part before the point." : ""}`,
    halve: `From decimal to binary: read what is left over from the bottom to the top, and you get ${whole.length > 40 ? "the binary number" : whole}.${shown.fraction ? " This way is only for the part before the point." : ""}`,
  }[way];
  const visible = open ? rows : rows.slice(0, SHOWN);

  return (
    <Panel
      id="steps"
      title={value ? "Step by step" : "Step by step, with 1010 0101"}
      hint={hint}
      actions={
        <Segmented<Way>
          label="Way"
          value={way}
          onChange={setWay}
          options={[
            { value: "places", label: "Add places" },
            { value: "double", label: "Double" },
            { value: "halve", label: "Halve" },
          ]}
          className="w-full sm:w-76"
        />
      }
    >
      {rows.length ? (
        <>
          <table className="mt-4 w-full table-fixed">
            <thead>
              <tr className="border-b">
                {heads.map((head) => (
                  <th key={head} scope="col" className={cellHead}>
                    {head}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {visible.map((row, index) => (
                <tr key={index} className="h-10 border-b last:border-b-0">
                  {row.map((text, column) => (
                    <td key={column} className={cn(cell, "py-2 [overflow-wrap:anywhere]", column === (way === "halve" ? 2 : way === "places" ? 2 : 1) ? "font-semibold" : column && "text-muted-foreground")}>
                      {text}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > SHOWN && (
            <MoreRows open={open} onClick={() => setOpen(!open)}>
              {open ? "Show fewer" : `Show all ${rows.length} steps`}
            </MoreRows>
          )}
        </>
      ) : (
        <p className="mt-4 text-muted-foreground">There is no 1 in it, so there is nothing to add. The answer is 0.</p>
      )}
    </Panel>
  );
}
