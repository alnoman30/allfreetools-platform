"use client";

import Link from "next/link";
import { useRef, useState } from "react";

import { Icon } from "@/components/tools/icon";
import { IconTile } from "@/components/tools/icon-tile";
import { Button } from "@/components/ui/button";
import { categoriesWithCount, categoryHref, countLabel } from "@/lib/tools";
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
      <ul ref={list} className="-mx-2.5 grid gap-y-2 md:-mx-3 md:grid-cols-2 md:gap-y-3 xl:grid-cols-3 xl:gap-x-2">
        {filled.map((category, index) => (
          <li key={category.slug} className={cn(!all && index >= FIRST && "max-md:hidden")}>
            <Link href={categoryHref(category.slug)} className="group flex h-full items-center gap-4 rounded-panel p-2.5 transition-colors duration-120 hover:bg-brand-tint md:p-3">
              <IconTile name={category.icon} tone={category.tone} className="md:size-14 md:[&_svg]:size-7.5" />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-3">
                  <span className="text-h4 font-semibold group-hover:text-brand-text">{category.name}</span>
                  <span className="shrink-0 text-sm text-tertiary">{countLabel(category.count)}</span>
                </span>
                <span className="mt-0.5 block text-sm text-pretty text-muted-foreground">{category.description}</span>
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
        <div className="mt-8 flex flex-col gap-x-5 gap-y-3 border-t pt-6 lg:flex-row lg:items-center">
          <p className="shrink-0 text-sm font-medium">Coming soon</p>
          <ul className="flex flex-wrap gap-2">
            {empty.map((category) => (
              <li key={category.slug}>
                <Link href={categoryHref(category.slug)} className="flex h-9 items-center gap-2 rounded-control bg-muted px-3 text-sm text-muted-foreground transition-colors duration-120 hover:bg-brand-soft hover:text-foreground">
                  <Icon name={category.icon} className="size-4.5 text-tertiary" />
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
