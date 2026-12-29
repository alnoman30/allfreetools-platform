"use client";

import { useId, useState } from "react";
import { Check, Copy, Link } from "lucide-react";

import { Segmented, Setting } from "@/components/image/fields";
import { WeightTable } from "@/components/units/weight-table";
import { Button } from "@/components/ui/button";
import { writeEntry, writeResult, type Decimals } from "@/lib/units/number";
import { KG_PER_LB, poundsAndOunces, readWeight, stoneAndPounds, toUnit, weightFromHash, weightToHash, type Entry, type WeightUnit } from "@/lib/units/weight";
import { useHash } from "@/lib/use-hash";
import { cn } from "@/lib/utils";

/** Both boxes start empty. */
const START: Entry = { box: "kg", text: "" };
const everyday = [
  { name: "Newborn", kg: 3.5 },
  { name: "Carry-on", kg: 10 },
  { name: "Barbell", kg: 20 },
  { name: "Checked bag", kg: 23 },
  { name: "Adult", kg: 70 },
] as const;

const decimalOptions = [{ value: "auto", label: "Auto" }, ...(["0", "1", "2", "3"] as const).map((value) => ({ value, label: value, name: `${value} decimals` }))] as const;

/** Kilograms and pounds, both ways. The box that was typed in leads, the other one follows. */
export function KgToLbs({ aside }: { aside: React.ReactNode }) {
  const shared = weightFromHash(useHash());
  const [own, setOwn] = useState<Entry>();
  const [decimals, setDecimals] = useState<Decimals>("auto");
  const { box, text } = own ?? shared ?? START;
  const { kg, problem } = readWeight(text, box);

  const pick = (value: number) => setOwn({ box: "kg", text: writeEntry(value) });

  function field(unit: WeightUnit) {
    const leads = unit === box;
    return {
      unit,
      value: leads ? text : kg === undefined ? "" : writeResult(toUnit(kg, unit), decimals),
      problem: leads ? problem : undefined,
      onChange: (next: string) => setOwn({ box: unit, text: next }),
      // "1234.5" becomes "1,234.5", and "7 lb 8 oz" the number that it stands for.
      onBlur: () => leads && kg !== undefined && setOwn({ box, text: writeEntry(toUnit(kg, unit)) }),
    };
  }

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_20rem] lg:grid-rows-[auto_1fr] xl:grid-cols-[minmax(0,1fr)_23.75rem] xl:gap-6">
      <div className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] sm:gap-0">
          <WeightBox name="Kilograms" note={kg === undefined ? "For example 70 or 2.5" : `${writeResult(kg * 1000)} grams`} {...field("kg")} />
          <span aria-hidden className="hidden w-14 place-items-center self-start pt-7 text-h2 font-semibold text-tertiary sm:grid sm:h-31">
            =
          </span>
          <WeightBox
            name="Pounds"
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

        <div role="group" aria-label="Everyday weights" className="mt-4 flex flex-wrap gap-2">
          {everyday.map((item) => (
            <button
              key={item.name}
              type="button"
              aria-pressed={kg === item.kg}
              onClick={() => pick(item.kg)}
              className={cn(
                "flex h-9 items-center gap-2 rounded-control border px-3 text-sm font-medium transition-colors duration-120",
                kg === item.kg ? "border-brand-line bg-brand-tint text-brand-text" : "border-border hover:border-brand-line",
              )}
            >
              {item.name} <span className="font-normal text-tertiary">{item.kg} kg</span>
            </button>
          ))}
        </div>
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
            <CopyLink hash={kg === undefined ? undefined : weightToHash(kg, box)} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <WeightTable chosen={kg} onPick={pick} />
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

const unitNames: Record<WeightUnit, string> = { kg: "kilograms", lb: "pounds" };

function WeightBox({
  name,
  unit,
  value,
  note,
  problem,
  onChange,
  onBlur,
}: {
  name: string;
  unit: WeightUnit;
  value: string;
  note: React.ReactNode;
  problem?: string;
  onChange: (value: string) => void;
  onBlur: () => void;
}) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="mb-2 flex items-center gap-2 text-sm leading-5 font-medium">
        <span aria-hidden className={cn("size-2.5 rounded-full", unit === "kg" ? "bg-amber" : "bg-primary")} />
        {name}
      </label>
      <div
        className={cn(
          "@container flex h-17 items-center rounded-control border bg-background pr-2 pl-4 transition-colors duration-120 hover:border-brand-line focus-within:border-brand-line has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-ring sm:h-24 md:pl-5",
          problem ? "border-error" : "border-input",
        )}
      >
        <input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          spellCheck={false}
          value={value}
          aria-invalid={problem ? true : undefined}
          aria-describedby={`${id}-note`}
          onFocus={(event) => event.target.select()}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          className="h-full w-full min-w-0 bg-transparent text-[clamp(1.625rem,12cqw,2.875rem)] font-semibold tracking-[-0.02em] tabular-nums focus-visible:outline-none"
        />
        <span aria-hidden className="shrink-0 px-2 text-lead font-medium text-tertiary">
          {unit}
        </span>
        <CopyButton text={value && !problem ? `${value} ${unit}` : undefined} label={`Copy ${unitNames[unit]}`} />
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

/** Copies a result. The check mark stays until the result changes. */
function CopyButton({ text, label }: { text?: string; label: string }) {
  const [copied, setCopied] = useState<string>();
  const done = text !== undefined && copied === text;
  return (
    <button
      type="button"
      aria-label={done ? "Copied" : label}
      title={label}
      disabled={!text}
      onClick={() => {
        if (text) navigator.clipboard.writeText(text).then(() => setCopied(text), () => undefined);
      }}
      className="grid size-11 shrink-0 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-tint disabled:text-tertiary/60"
    >
      {done ? <Check className="size-5 text-success" /> : <Copy className="size-5" strokeWidth={1.75} />}
    </button>
  );
}

function WorkingOut({ kg, from, decimals }: { kg?: number; from: WeightUnit; decimals: Decimals }) {
  const fromKg = from === "kg";
  const to = fromKg ? "lb" : "kg";
  const amount = kg === undefined ? undefined : toUnit(kg, from);
  /** The sum in your head: 2 x 1.1 is close to 2.2046, and half less a tenth to 0.4536. */
  const about = (factor: number) => <b className="font-semibold text-foreground">{writeResult((amount ?? 0) * factor)}</b>;
  return (
    <>
      <p aria-live="polite" className="text-h4 leading-6.5 font-semibold break-words tabular-nums">
        {amount === undefined || kg === undefined ? (
          <span className="font-normal text-muted-foreground">Type a weight to see the sum.</span>
        ) : (
          <>
            {writeEntry(amount)} {from} <span className="font-normal text-muted-foreground">{fromKg ? "÷" : "×"} {KG_PER_LB} =</span> {writeResult(toUnit(kg, to), decimals)} {to}
          </>
        )}
      </p>
      <div className="mt-3.5 rounded-control bg-amber/15 px-3.5 py-3 text-sm leading-5.5 text-muted-foreground tabular-nums">
        <p className="font-semibold text-foreground">In your head</p>
        <p className="min-h-11 sm:max-lg:min-h-0">
          {!amount ? (
            fromKg ? "Double the kilograms, then add a tenth of that to get pounds." : "Halve the pounds, then take off a tenth of that to get kilograms."
          ) : fromKg ? (
            <>
              Double it: {about(2)}. Add a tenth: {about(0.2)}. That makes about {about(2.2)}&nbsp;lb.
            </>
          ) : (
            <>
              Halve it: {about(0.5)}. Take off a tenth: {about(0.05)}. That makes about {about(0.45)}&nbsp;kg.
            </>
          )}
        </p>
      </div>
    </>
  );
}

function Row({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 border-b py-2 last:border-b-0">
      <dt className="text-sm text-muted-foreground">{name}</dt>
      <dd className="min-w-0 text-right font-semibold break-words tabular-nums">{value}</dd>
    </div>
  );
}

function CopyLink({ hash }: { hash?: string }) {
  const [copied, setCopied] = useState<string>();
  /** The browser did not let us copy, so people get the link itself. */
  const [manual, setManual] = useState<string>();
  const done = hash !== undefined && copied === hash;

  async function copy() {
    const url = window.location.origin + window.location.pathname + hash;
    try {
      await navigator.clipboard.writeText(url);
      setManual(undefined);
      setCopied(hash);
    } catch {
      setManual(url);
    }
  }

  return (
    <>
      <Button variant="outline" className="w-full" onClick={copy} disabled={!hash}>
        {done ? <Check className="text-success" /> : <Link strokeWidth={1.75} />}
        <span aria-live="polite">{done ? "Link copied" : "Copy a link to this weight"}</span>
      </Button>
      {manual && (
        <input readOnly aria-label="Link to this weight" value={manual} onFocus={(event) => event.target.select()} className="mt-2 h-11 w-full rounded-control border border-input bg-subtle px-3 text-sm" />
      )}
    </>
  );
}
