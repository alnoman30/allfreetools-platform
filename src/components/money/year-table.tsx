"use client";

import { useState } from "react";

import { cell, cellHead, MoreRows } from "@/components/money/parts";
import { cn } from "@/lib/utils";

export interface YearRow {
  name: string;
  values: readonly string[];
}

/** A row for every year. The last column is the one that counts. */
export function YearTable({
  heads,
  rows,
  first = 10,
  /** Columns that phones have no room for. */ wide = [],
}: {
  heads: readonly string[];
  rows: readonly YearRow[];
  first?: number;
  wide?: readonly number[];
}) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, first);
  const hide = (index: number) => wide.includes(index) && "max-md:hidden";
  return (
    <>
      <div className="overflow-x-auto">
        <table className="mt-4 w-full text-[0.8125rem] sm:text-base">
          <thead>
            <tr>
              {heads.map((head, index) => (
                <th key={head} scope="col" className={cn(cellHead, hide(index))}>
                  {head}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.name} className="h-11 border-t">
                <th scope="row" className={cn(cell, "font-medium")}>
                  {row.name}
                </th>
                {row.values.map((value, index) => (
                  <td key={index} className={cn(cell, hide(index + 1), index === row.values.length - 1 && "font-semibold")}>
                    {value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {rows.length > first && (
        <MoreRows open={all} onClick={() => setAll(!all)}>
          {all ? "Show fewer years" : `Show all ${rows.length} years`}
        </MoreRows>
      )}
    </>
  );
}
