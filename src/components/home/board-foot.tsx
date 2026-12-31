"use client";

import { useId } from "react";
import { Plus, X } from "lucide-react";

import { LengthField } from "@/components/home/length-field";
import { LumberStack } from "@/components/home/lumber-stack";
import { Setting, ToggleRow } from "@/components/image/fields";
import { Callout, Field, Panel, PercentChips, Stats } from "@/components/money/parts";
import { Answer, ResetButton } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { check, MONEY_OR_ZERO, usd, type Limit, type Read } from "@/lib/money/format";
import { boardFeet, cubicFeet, quarters, usualBoards, woods, type Board, type WoodName } from "@/lib/home/lumber";
import { CU_M, number, plural, readFeet } from "@/lib/home/measure";
import { readLength, toLength } from "@/lib/units/length";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

const MOST = 12;
const indexes = Array.from({ length: MOST }, (_, index) => index);
const parts = ["q", "t", "w", "l"] as const;
type Part = (typeof parts)[number];

type Form = { count: string; wood: WoodName; extra: string; price: string; thin: "yes" | "no" } & Record<string, string>;
const blank = {
  count: "1",
  wood: "red-oak",
  extra: "0",
  price: "",
  thin: "yes",
  ...Object.fromEntries(indexes.flatMap((index) => parts.map((part) => [`${part}${index}`, part === "q" ? "1" : ""]))),
} as Form;
const names = Object.keys(woods) as WoodName[];
const allowed = { count: indexes.map((index) => String(index + 1)), wood: names, extra: ["0", "10", "20", "30"], thin: ["yes", "no"] };
const PIECES: Limit = { min: 1, max: 10_000, whole: true, hint: "1 or more" };

/** Inches as they are said at a lumberyard: 2, 1.5, 1 3/4 or 5/4. */
function readInches(text: string, most: number): Read {
  const { mm, problem } = readLength(text, "in");
  if (problem) return { problem: "Such as 2 or 5/4" };
  if (mm === undefined) return {};
  const inches = toLength(mm, "in");
  return inches > 0 && inches <= most ? { value: Number(inches.toFixed(6)) } : { problem: inches > 0 ? "Too large" : "Above 0" };
}

const sample: readonly Board[] = [{ pieces: 6, thickness: 1, width: 8, length: 8 }];

/** Board feet of a list of boards, with their price and their weight. */
export function BoardFoot() {
  const id = useId();
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const count = Number(form.count);
  const thin = form.thin === "yes";
  const wood = woods[form.wood];

  const rows = indexes.slice(0, count).map((index) => {
    const q = check(form[`q${index}`], PIECES);
    const t = readInches(form[`t${index}`], 24);
    const w = readInches(form[`w${index}`], 120);
    const l = readFeet(form[`l${index}`], "us", { max: 200 });
    const board: Board | undefined = q.value && t.value && w.value && l.value ? { pieces: q.value, thickness: t.value, width: w.value, length: l.value } : undefined;
    return { q, t, w, l, board, feet: board && boardFeet(board, thin) };
  });
  const boards = rows.flatMap(({ board }) => board ?? []);
  const pieces = boards.reduce((sum, board) => sum + board.pieces, 0);
  const total = boards.length ? boards.reduce((sum, board) => sum + boardFeet(board, thin), 0) : undefined;
  const cubic = boards.reduce((sum, board) => sum + cubicFeet(board), 0);
  const extra = Number(form.extra);
  const buy = total === undefined ? undefined : total * (1 + extra / 100);
  const price = check(form.price, MONEY_OR_ZERO);
  const under = thin && boards.some(({ thickness }) => thickness < 1);

  const change = (index: number, part: Part, value: string) => set({ [`${part}${index}`]: value } as Partial<Form>);
  const empty = (index: number) => !form[`t${index}`] && !form[`w${index}`] && !form[`l${index}`];
  function add(board?: readonly [number, number, number]) {
    // The first empty line is used before a new one is made.
    const free = indexes.slice(0, count).find(empty);
    const index = board && free !== undefined ? free : count;
    if (index >= MOST) return;
    set({ count: String(Math.max(count, index + 1)), ...(board && { [`t${index}`]: String(board[0]), [`w${index}`]: String(board[1]), [`l${index}`]: String(board[2]) }) } as Partial<Form>);
  }
  function remove(index: number) {
    const lines = indexes.map((at) => parts.map((part) => form[`${part}${at}`]));
    lines.splice(index, 1);
    lines.push(["1", "", "", ""]);
    set({ ...Object.fromEntries(lines.flatMap((line, at) => parts.map((part, place) => [`${part}${at}`, line[place]]))), count: String(Math.max(1, count - 1)) } as Partial<Form>);
  }

  const columns = "grid-cols-[minmax(0,4.5rem)_minmax(0,1fr)_minmax(0,1fr)] sm:grid-cols-[minmax(0,4.5rem)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.6fr)_minmax(0,5.5rem)_2.25rem]";
  const heads = ["Pieces", "Thick", "Wide", "Long", "Board feet"];
  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <LumberStack boards={boards.length ? boards : sample} faint={!boards.length} color={wood.color} label={boards.length ? `A pile of ${plural(pieces, "board")} of ${wood.name.toLowerCase()}.` : "An example of a pile of boards."} />

        <div aria-hidden className={cn("mt-5 hidden gap-2 px-0.5 text-sm text-muted-foreground sm:grid", columns)}>
          {heads.map((head) => (
            <span key={head} className="last:text-right">
              {head}
            </span>
          ))}
        </div>
        <datalist id={`${id}quarters`}>
          {quarters.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        <ul className="max-sm:mt-4 sm:mt-2">
          {rows.map((row, index) => (
            <li key={index} aria-label={`Board ${index + 1}`} className={cn("grid items-start gap-2 max-sm:border-b max-sm:py-3 max-sm:first:pt-0 sm:py-1", columns)}>
              <Small label={heads[0]} name={`Pieces of board ${index + 1}`} value={form[`q${index}`]} onChange={(text) => change(index, "q", text)} problem={row.q.problem} />
              <Small label={heads[1]} name={`Thickness of board ${index + 1}`} unit="in" sample="4/4" list={`${id}quarters`} value={form[`t${index}`]} onChange={(text) => change(index, "t", text)} problem={row.t.problem} />
              <Small label={heads[2]} name={`Width of board ${index + 1}`} unit="in" sample="8" value={form[`w${index}`]} onChange={(text) => change(index, "w", text)} problem={row.w.problem} />
              <div className="max-sm:col-span-3 max-sm:flex max-sm:items-end max-sm:gap-2 sm:contents">
                <div className="max-sm:min-w-0 max-sm:flex-1">
                  <span aria-hidden className="mb-1 block text-sm text-muted-foreground sm:hidden">
                    {heads[3]}
                  </span>
                  <LengthField small hideLabel label={`Length of board ${index + 1}`} system="us" value={form[`l${index}`]} sample="8" onChange={(text) => change(index, "l", text)} problem={row.l.problem} />
                </div>
                <p className="flex h-11 items-center justify-end font-semibold tabular-nums max-sm:min-w-20">
                  {row.feet === undefined ? <span className="text-tertiary">–</span> : number(row.feet)}
                  <span className="ml-1 font-normal text-muted-foreground sm:sr-only">bd ft</span>
                </p>
                <button type="button" aria-label={`Remove board ${index + 1}`} disabled={count === 1 && empty(index)} onClick={() => remove(index)} className="grid h-11 w-9 shrink-0 place-items-center rounded-control text-tertiary transition-colors duration-120 hover:text-foreground disabled:text-tertiary/40">
                  <X className="size-4.5" />
                </button>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-2 flex items-center justify-between gap-3">
          <button type="button" disabled={count >= MOST} onClick={() => add()} className="-ml-3 flex h-10 items-center gap-1.5 rounded-control px-3 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint disabled:text-tertiary/60">
            <Plus aria-hidden className="size-4.5" strokeWidth={1.75} />
            Add another size
          </button>
          <div className="-mr-3">
            <ResetButton disabled={untouched} onClick={reset} />
          </div>
        </div>

        <Answer
          className="mt-3"
          title="Together"
          copyText={total === undefined ? undefined : `${number(total)} board feet`}
          note={total === undefined ? "Fill in the thickness, the width and the length." : `${plural(pieces, "board")}${count > 1 ? ` in ${plural(boards.length, "size")}` : ""}${extra ? `, or ${number(buy!)} with ${extra}% extra` : ""}`}
        >
          {total === undefined ? "–" : `${number(total)} board feet`}
        </Answer>
        <Stats
          items={[
            { name: "Cost", value: buy !== undefined && price.value ? usd(buy * price.value) : undefined, note: price.value ? `at ${usd(price.value)} for a board foot` : "with a price in the panel" },
            { name: "Weight", value: total === undefined ? undefined : `About ${Math.max(1, Math.round(cubic * wood.pounds)).toLocaleString("en-US")} lb`, note: `${wood.name.toLowerCase()}, dry` },
            { name: "Volume", value: total === undefined ? undefined : `${number(cubic)} cu ft`, note: total === undefined ? undefined : `${(cubic * CU_M).toFixed(3)} cubic meters` },
          ]}
        />
        {under && <Callout title="Under 1 inch counts as 1 inch">Lumberyards sell thin boards that way. You can turn it off in the panel.</Callout>}
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Kind of wood" hint="For the weight. The board feet stay the same.">
          <div role="group" aria-label="Kind of wood" className="grid grid-cols-2 gap-2">
            {names.map((name) => (
              <button key={name} type="button" aria-pressed={name === form.wood} onClick={() => set({ wood: name } as Partial<Form>)} className={cn("flex h-11 min-w-0 items-center gap-2 rounded-control border px-2 text-sm font-medium max-[23rem]:gap-1.5 max-[23rem]:px-1.5 max-[23rem]:text-xs transition-colors duration-120", name === form.wood ? "border-brand-line bg-brand-tint text-brand-text" : "border-input hover:border-brand-line")}>
                <span aria-hidden className="size-6 shrink-0 rounded-[0.1875rem]" style={{ background: woods[name].color }} />
                <span className="truncate">{woods[name].name}</span>
              </button>
            ))}
          </div>
        </Setting>
        <Setting title="Price">
          <Field small label="For one board foot" unit="$" placeholder="6.50" value={form.price} onChange={(text) => set({ price: text } as Partial<Form>)} problem={price.problem} />
        </Setting>
        <Setting title="Extra for waste">
          <PercentChips label="Extra for waste" values={[0, 10, 20, 30]} value={extra} onPick={(percent) => set({ extra: String(percent) } as Partial<Form>)} className="grid-cols-4" />
          <p className="mt-2 text-sm text-tertiary">Knots, cracks and cuts take their share. For rough lumber, many people add 20% to 30%.</p>
        </Setting>
        <Setting title="Thin boards">
          <ToggleRow label="Count under 1 inch as 1 inch" note="As a lumberyard does." checked={thin} onChange={(on) => set({ thin: on ? "yes" : "no" } as Partial<Form>)} />
        </Setting>
        <Setting title="Share">
          <CopyLink thing="list" hash={total === undefined ? undefined : link} />
        </Setting>
      </div>

      <div className="min-w-0 lg:col-span-2">
        <Panel id="usual" title="Usual sizes" hint="Thickness and width in inches, length in feet. Tap one to add it to your list.">
          <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {usualBoards.map((board) => {
              const [thickness, width, length] = board;
              const feet = boardFeet({ pieces: 1, thickness, width, length });
              return (
                <li key={board.join()}>
                  <button type="button" disabled={count >= MOST && !indexes.slice(0, count).some(empty)} onClick={() => add(board)} className="flex w-full items-center justify-between gap-2 rounded-control border border-border px-3 py-2.5 text-left tabular-nums transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint disabled:opacity-50">
                    <span>
                      <span className="block font-semibold">
                        {thickness} × {width} × {length}
                      </span>
                      <span className="block text-sm text-muted-foreground">{number(feet)} bd ft</span>
                    </span>
                    <Plus aria-hidden className="size-4.5 shrink-0 text-brand-text" strokeWidth={1.75} />
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>
      </div>
    </div>
  );
}

/** A low field for a line of the list. Its name stands above it only on a phone. */
function Small({ label, name, unit, sample, list, value, onChange, problem }: { label: string; name: string; unit?: string; sample?: string; list?: string; value: string; onChange: (value: string) => void; problem?: string }) {
  const id = useId();
  return (
    <div className="min-w-0">
      <span aria-hidden className="mb-1 block text-sm text-muted-foreground sm:hidden">
        {label}
      </span>
      <div className={cn("flex h-11 items-center rounded-control border bg-background transition-colors duration-120 field hover:border-brand-line", problem ? "border-error" : "border-input")}>
        <input
          aria-label={name}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem ? id : undefined}
          list={list}
          inputMode={list ? "text" : "decimal"}
          autoComplete="off"
          spellCheck={false}
          maxLength={12}
          placeholder={sample}
          value={value}
          onFocus={(event) => event.target.select()}
          onChange={(event) => onChange(event.target.value)}
          className="h-full w-full min-w-0 bg-transparent pl-3 font-medium tabular-nums placeholder:font-normal placeholder:text-tertiary/50 focus-visible:outline-none [&::-webkit-calendar-picker-indicator]:hidden!"
        />
        {unit && (
          <span aria-hidden className="shrink-0 pr-3 text-tertiary">
            {unit}
          </span>
        )}
      </div>
      {problem && (
        <p id={id} role="alert" className="mt-1 text-sm leading-4.5 text-error">
          {problem}
        </p>
      )}
    </div>
  );
}
