"use client";

import { useState } from "react";

import { Segmented } from "@/components/image/fields";
import { Button } from "@/components/ui/button";
import type { WeightUnit } from "@/lib/units/weight";
import { cn } from "@/lib/utils";

export interface WeightList {
  value: string;
  label: string;
  caption: string;
  weights: readonly number[];
  /** The rows that show before someone asks for all, as [first, one past the last]. */
  wide: readonly [number, number];
  phone: readonly [number, number];
  more: string;
  /** What the columns after the weight hold. */
  heads: readonly [string, string?];
  row: (weight: number) => readonly [string, string?];
}

/** A tab that is not a list, such as a chart. */
export interface ExtraTab {
  value: string;
  label: string;
  hint: string;
  content: React.ReactNode;
}

/** Ready answers. All lists are in the page, so they can be found and read without JavaScript. */
export function WeightTable({
  unit,
  lists,
  extra,
  chosen,
  onPick,
  className,
}: {
  unit: WeightUnit;
  lists: readonly WeightList[];
  extra?: ExtraTab;
  /** The weight in the boxes above, in `unit`. */
  chosen?: number;
  onPick: (weight: number) => void;
  /** For the width of the tabs. */
  className?: string;
}) {
  const [which, setWhich] = useState(lists[0].value);
  const [open, setOpen] = useState<readonly string[]>([]);

  return (
    <section aria-labelledby="weights-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 id="weights-title" className="text-h4 font-semibold">
            Quick table
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{extra && which === extra.value ? extra.hint : "Tap a row to use that weight."}</p>
        </div>
        <Segmented label="Table" value={which} onChange={setWhich} options={extra ? [...lists, extra] : lists} className={cn("sm:w-70", className)} />
      </div>
      {lists.map((list) => (
        <div key={list.value} hidden={list.value !== which}>
          <Weights unit={unit} list={list} all={open.includes(list.value)} chosen={chosen} onPick={onPick} onOpen={() => setOpen([...open, list.value])} />
        </div>
      ))}
      {extra && <div hidden={extra.value !== which}>{extra.content}</div>}
    </section>
  );
}

function Weights({ unit, list, all, chosen, onPick, onOpen }: { unit: WeightUnit; list: WeightList; all: boolean; chosen?: number; onPick: (weight: number) => void; onOpen: () => void }) {
  const cut = (index: number, [first, end]: readonly [number, number]) => !all && (index < first || index >= end);
  const wideHasAll = list.wide[1] - list.wide[0] === list.weights.length;
  const three = list.heads[1] !== undefined;
  return (
    <>
      {/* The rows flow into columns, which takes away the meaning of a table unless the roles are given. */}
      <table role="table" className="mt-3 block w-full tabular-nums">
        <caption className="sr-only">{list.caption}</caption>
        <thead role="rowgroup" className="sr-only">
          <tr role="row">
            {[unit === "kg" ? "Kilograms" : "Pounds", ...list.heads].map(
              (head) =>
                head && (
                  <th key={head} role="columnheader" scope="col">
                    {head}
                  </th>
                ),
            )}
          </tr>
        </thead>
        <tbody role="rowgroup" className="block gap-x-8 sm:columns-2 xl:columns-3">
          {list.weights.map((weight, index) => {
            const [result, other] = list.row(weight);
            return (
              <tr
                key={weight}
                role="row"
                className={cn(
                  "relative grid h-11 break-inside-avoid items-center border-b px-1 text-right transition-colors duration-120 sm:h-10",
                  three ? "grid-cols-[4rem_1fr_1fr] sm:grid-cols-[3.5rem_1fr_6.25rem]" : "grid-cols-[4rem_1fr]",
                  weight === chosen ? "bg-amber/20" : "hover:bg-brand-tint",
                  cut(index, list.wide) ? "hidden" : cut(index, list.phone) && "max-sm:hidden",
                )}
              >
                <td role="cell" className="text-left text-muted-foreground">
                  {/* The button covers the whole row. */}
                  <button type="button" aria-pressed={weight === chosen} onClick={() => onPick(weight)} className="text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring">
                    {weight} {unit}
                  </button>
                </td>
                <td role="cell" className="font-semibold">
                  {result}
                </td>
                {three && (
                  <td role="cell" className="text-sm text-muted-foreground">
                    {other}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      {!all && (
        <Button variant="outline" className={cn("mt-4 w-full", wideHasAll && "sm:hidden")} onClick={onOpen}>
          {list.more}
        </Button>
      )}
    </>
  );
}
