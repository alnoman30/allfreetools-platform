"use client";

import { Search } from "lucide-react";

import { useSearch } from "@/components/search/search-provider";
import { TypingHint } from "@/components/search/typing-hint";
import { cn } from "@/lib/utils";

/** Looks like the hero search field. On phones it opens search full screen. */
export function PhoneSearchButton({ className }: { className?: string }) {
  const { openSearch } = useSearch();
  return (
    <button
      type="button"
      onClick={openSearch}
      className={cn("flex h-14 w-full items-center gap-3 rounded-control border border-input bg-background pr-1.5 pl-4 text-left", className)}
    >
      <Search aria-hidden className="size-5 shrink-0 text-foreground" strokeWidth={1.75} />
      <TypingHint className="min-w-0 flex-1" />
      <span className="flex h-11 items-center rounded-control bg-amber px-5 leading-5 font-semibold text-on-amber max-[23rem]:px-3.5">
        Search<span className="sr-only"> tools</span>
      </span>
    </button>
  );
}
