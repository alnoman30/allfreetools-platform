"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { Icon } from "@/components/tools/icon";
import { Button } from "@/components/ui/button";
import { categoriesWithCount, categoryHref, countLabel } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Phones start with this many, so the page does not get too long. */
const FIRST = 10;

/** One row each on phones, a cabinet of small drawers on larger screens. */
export function CategoryGrid() {
  const [all, setAll] = useState(false);
  const list = useRef<HTMLUListElement>(null);

  return (
    <>
      <ul ref={list} className="border-t md:grid md:grid-cols-2 md:border-l lg:grid-cols-3 xl:grid-cols-4">
        {categoriesWithCount.map((category, index) => (
          <li key={category.slug} className={cn("border-b md:border-r", !all && index >= FIRST && "max-md:hidden")}>
            <Link
              href={categoryHref(category.slug)}
              className="group flex h-16 items-center gap-4 px-4 transition-colors duration-120 hover:bg-accent md:h-24 md:px-5"
            >
              <Icon name={category.icon} className={cn("size-6 shrink-0 md:size-7", category.count ? "text-brand-text" : "text-tertiary")} />
              <span className="flex min-w-0 flex-1 items-center justify-between gap-3 md:flex-col md:items-start md:gap-0.5">
                <span className="leading-5 font-medium group-hover:text-brand-text md:text-[1.0625rem] md:leading-5.5 md:font-semibold">{category.name}</span>
                <span className="shrink-0 text-sm text-tertiary">{countLabel(category.count)}</span>
              </span>
              <ChevronRight aria-hidden className="size-4.5 shrink-0 text-tertiary group-hover:text-brand-text" strokeWidth={1.75} />
            </Link>
          </li>
        ))}
      </ul>
      {!all && (
        <Button
          variant="outline"
          className="mt-6 w-full md:hidden"
          onClick={() => {
            setAll(true);
            // The button goes away, so the first new row takes over the focus.
            requestAnimationFrame(() => list.current?.children[FIRST]?.querySelector("a")?.focus({ preventScroll: true }));
          }}
        >
          Show all {categoriesWithCount.length} categories
        </Button>
      )}
    </>
  );
}
