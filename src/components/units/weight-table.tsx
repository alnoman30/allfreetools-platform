"use client";

import { useState } from "react";

import { Segmented } from "@/components/image/fields";
import { Button } from "@/components/ui/button";
import { writeResult } from "@/lib/units/number";
import { KG_PER_LB, poundsAndOunces } from "@/lib/units/weight";
import { cn } from "@/lib/utils";

type Which = "all" | "body";

interface List {
  value: Which;
  label: string;
  caption: string;
  weights: readonly number[];
  /** The rows that show before someone asks for all, as [first, one past the last]. */
  wide: readonly [number, number];
  phone: readonly [number, number];
  more: string;
}

const lists: readonly List[] = [
  {
    value: "all",
    label: "1 to 100 kg",
    caption: "Kilograms to pounds, 1 to 100 kg",
    weights: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 23, 25, 30, 40, 50, 60, 70, 75, 80, 90, 100],
    wide: [0, 24],
    phone: [0, 12],
    more: "Show up to 100 kg",
  },
  {
    value: "body",
    label: "Body weight",
    caption: "Body weight in kilograms and pounds, 40 to 120 kg",
    weights: Array.from({ length: 81 }, (_, index) => index + 40),
    wide: [10, 34],
    phone: [20, 32],
    more: "Show every kilogram from 40 to 120",
  },
];

/** Ready answers. Both lists are in the page, so they can be found and read without JavaScript. */
export function WeightTable({ chosen, onPick }: { chosen?: number; onPick: (kg: number) => void }) {
  const [which, setWhich] = useState<Which>("all");
  const [open, setOpen] = useState<readonly Which[]>([]);

  return (
    <section aria-labelledby="weights-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 id="weights-title" className="text-h4 font-semibold">
            Quick table
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Tap a row to use that weight.</p>
        </div>
        <Segmented<Which> label="Table" value={which} onChange={setWhich} options={lists} className="sm:w-70" />
      </div>
      {lists.map((list) => (
        <div key={list.value} hidden={list.value !== which}>
          <Weights list={list} all={open.includes(list.value)} chosen={chosen} onPick={onPick} onOpen={() => setOpen([...open, list.value])} />
        </div>
      ))}
    </section>
  );
}

function Weights({ list, all, chosen, onPick, onOpen }: { list: List; all: boolean; chosen?: number; onPick: (kg: number) => void; onOpen: () => void }) {
  const cut = (index: number, [first, end]: readonly [number, number]) => !all && (index < first || index >= end);
  const wideHasAll = list.wide[1] - list.wide[0] === list.weights.length;
  return (
    <>
      {/* The rows flow into columns, which takes away the meaning of a table unless the roles are given. */}
      <table role="table" className="mt-3 block w-full tabular-nums">
        <caption className="sr-only">{list.caption}</caption>
        <thead role="rowgroup" className="sr-only">
          <tr role="row">
            <th role="columnheader" scope="col">
              Kilograms
            </th>
            <th role="columnheader" scope="col">
              Pounds
            </th>
            <th role="columnheader" scope="col">
              Pounds and ounces
            </th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block gap-x-8 sm:columns-2 xl:columns-3">
          {list.weights.map((kg, index) => (
            <tr
              key={kg}
              role="row"
              className={cn(
                "relative grid h-11 break-inside-avoid grid-cols-[4rem_1fr_1fr] items-center border-b px-1 text-right transition-colors duration-120 sm:h-10 sm:grid-cols-[3.5rem_1fr_6.25rem]",
                kg === chosen ? "bg-amber/20" : "hover:bg-brand-tint",
                cut(index, list.wide) ? "hidden" : cut(index, list.phone) && "max-sm:hidden",
              )}
            >
              <td role="cell" className="text-left text-muted-foreground">
                {/* The button covers the whole row. */}
                <button type="button" aria-pressed={kg === chosen} onClick={() => onPick(kg)} className="text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring">
                  {kg} kg
                </button>
              </td>
              <td role="cell" className="font-semibold">
                {writeResult(kg / KG_PER_LB, "2")} lb
              </td>
              <td role="cell" className="text-sm text-muted-foreground">
                {poundsAndOunces(kg)}
              </td>
            </tr>
          ))}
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
