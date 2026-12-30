"use client";

import { useState } from "react";

import { Segmented } from "@/components/image/fields";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface QuickList {
  value: string;
  label: string;
  caption: string;
  values: readonly number[];
  /** The rows that show before someone asks for all, as [first, one past the last]. */
  wide: readonly [number, number];
  phone: readonly [number, number];
  more: string;
  /** What the columns after the value hold. */
  heads: readonly [string, string?];
  row: (value: number) => readonly [string, string?];
  /** Other widths for the columns. */
  columns?: string;
  /** Other numbers of rows next to each other. */
  flow?: string;
}

/** A tab that is not a list, such as a chart. */
export interface ExtraTab {
  value: string;
  label: string;
  hint: string;
  content: React.ReactNode;
}

/** Ready answers. All lists are in the page, so they can be found and read without JavaScript. */
export function QuickTable({
  thing,
  name,
  unit,
  write = (value) => `${value} ${unit}`,
  lists,
  extra,
  chosen,
  onPick,
  className,
}: {
  /** "weight", "length" or "temperature" */
  thing: string;
  /** Of the first column. */
  name: string;
  /** Written after every value in the first column. */
  unit?: string;
  /** For values that are not shown as they are, such as minutes that stand for a time. */
  write?: (value: number) => string;
  lists: readonly QuickList[];
  extra?: ExtraTab;
  /** The value in the boxes above, in `unit`. */
  chosen?: number;
  onPick: (value: number) => void;
  /** For the width of the tabs. */
  className?: string;
}) {
  const [which, setWhich] = useState(lists[0].value);
  const [open, setOpen] = useState<readonly string[]>([]);

  return (
    <section aria-labelledby="table-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h2 id="table-title" className="text-h4 font-semibold">
            Quick table
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{extra && which === extra.value ? extra.hint : `Tap a row to use that ${thing}.`}</p>
        </div>
        <Segmented label="Table" value={which} onChange={setWhich} options={extra ? [...lists, extra] : lists} className={cn("sm:w-70", className)} />
      </div>
      {lists.map((list) => (
        <div key={list.value} hidden={list.value !== which}>
          <Rows name={name} write={write} list={list} all={open.includes(list.value)} chosen={chosen} onPick={onPick} onOpen={() => setOpen([...open, list.value])} />
        </div>
      ))}
      {extra && <div hidden={extra.value !== which}>{extra.content}</div>}
    </section>
  );
}

function Rows({ name, write, list, all, chosen, onPick, onOpen }: { name: string; write: (value: number) => string; list: QuickList; all: boolean; chosen?: number; onPick: (value: number) => void; onOpen: () => void }) {
  const cut = (index: number, [first, end]: readonly [number, number]) => !all && (index < first || index >= end);
  const wideHasAll = list.wide[1] - list.wide[0] === list.values.length;
  const three = list.heads[1] !== undefined;
  return (
    <>
      {/* The rows flow into columns, which takes away the meaning of a table unless the roles are given. */}
      <table role="table" className="mt-3 block w-full tabular-nums">
        <caption className="sr-only">{list.caption}</caption>
        <thead role="rowgroup" className="sr-only">
          <tr role="row">
            {[name, ...list.heads].map(
              (head) =>
                head && (
                  <th key={head} role="columnheader" scope="col">
                    {head}
                  </th>
                ),
            )}
          </tr>
        </thead>
        <tbody role="rowgroup" className={cn("block gap-x-8", list.flow ?? "sm:columns-2 xl:columns-3")}>
          {list.values.map((value, index) => {
            const [result, other] = list.row(value);
            return (
              <tr
                key={value}
                role="row"
                className={cn(
                  "relative grid h-11 break-inside-avoid items-center border-b px-1 text-right transition-colors duration-120 sm:h-10",
                  list.columns ?? (three ? "grid-cols-[4rem_1fr_1fr] sm:grid-cols-[3.5rem_1fr_6.25rem]" : "grid-cols-[4rem_1fr]"),
                  value === chosen ? "bg-amber/20" : "hover:bg-brand-tint",
                  cut(index, list.wide) ? "hidden" : cut(index, list.phone) && "max-sm:hidden",
                )}
              >
                <td role="cell" className="text-left text-muted-foreground">
                  {/* The button covers the whole row. */}
                  <button type="button" aria-pressed={value === chosen} onClick={() => onPick(value)} className="text-left after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring">
                    {write(value)}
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
