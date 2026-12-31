"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { IconTile } from "@/components/tools/icon-tile";
import { Button } from "@/components/ui/button";
import { categoriesWithCount, categoryHref, categoryIcon, countLabel, toneOf } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Phones start with this many, so the page does not get too long. */
const FIRST = 8;

/** Groups with tools as cards, the others in one quiet line below. */
export function CategoryGrid() {
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const filled = categoriesWithCount.filter((category) => category.count);
  const empty = categoriesWithCount.filter((category) => !category.count);
  return (
    <>
      <ul ref={list} className="gutter grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filled.map((category, index) => (
          <li key={category.slug} className={cn(!all && index >= FIRST && "max-md:hidden")}>
            <Link
              href={categoryHref(category.slug)}
              style={toneOf(category.slug)}
              className="tone lift group flex h-full items-start gap-3.5 rounded-panel border bg-background p-4 md:gap-4 md:p-5"
            >
              <IconTile src={categoryIcon(category.slug)} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-h4 leading-5.5 font-bold transition-colors duration-120 group-hover:text-brand-text">{category.name}</span>
                  <span className="shrink-0 text-sm text-tertiary">{countLabel(category.count)}</span>
                </span>
                <span className="mt-1 block text-[0.9375rem] leading-5.5 text-pretty text-muted-foreground">{category.description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {!all && (
        <Button
          variant="outline"
          className="mt-5 w-full md:hidden"
          onClick={() => {
            setAll(true);
            // The button goes away, so the first new row takes over the focus.
            requestAnimationFrame(() => list.current?.children[FIRST]?.querySelector("a")?.focus({ preventScroll: true }));
          }}
        >
          Show all {filled.length} categories
        </Button>
      )}
      {empty.length > 0 && (
        <div className="mt-8 flex flex-col items-center gap-x-5 gap-y-3 lg:flex-row lg:justify-center">
          <p className="shrink-0 text-sm font-medium">Coming soon</p>
          <ul className="flex flex-wrap gap-2 max-lg:justify-center">
            {empty.map((category) => (
              <li key={category.slug}>
                <Link
                  href={categoryHref(category.slug)}
                  className="flex h-10 items-center gap-2.5 rounded-control bg-muted pr-3.5 pl-2 text-sm text-muted-foreground transition-colors duration-120 hover:bg-brand-soft hover:text-foreground"
                >
                  <IconTile src={categoryIcon(category.slug)} size="xs" />
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}
