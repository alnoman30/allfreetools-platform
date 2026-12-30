"use client";

import { Search } from "lucide-react";

import { useSearch } from "@/components/search/search-provider";
import { cn } from "@/lib/utils";

/** Looks like the hero search field. On phones it opens search full screen. */
export function PhoneSearchButton({ className }: { className?: string }) {
  const { openSearch } = useSearch();
  return (
    <button
      type="button"
      onClick={openSearch}
      className={cn("flex h-14 w-full items-center gap-3 rounded-panel bg-background pr-1.5 pl-4 text-left", className)}
    >
      <Search aria-hidden className="size-5 shrink-0 text-brand-text" strokeWidth={1.75} />
      <span aria-hidden className="flex-1 truncate text-tertiary">
        Try “resize photo”
      </span>
      <span className="flex h-11 items-center rounded-control bg-amber px-5 leading-5 font-medium text-on-amber max-[23rem]:px-3.5">
        Search<span className="sr-only"> tools</span>
      </span>
    </button>
  );
}
