"use client";

import { useState } from "react";
import { Check, Copy, RefreshCw } from "lucide-react";

import { HeartButton, type Favorites } from "@/components/generators/saved";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface NameItem {
  name: string;
  /** A short remark next to the name in the list. */
  note?: string;
}

/** As large as the longest word allows. Longer names start smaller, so they take two lines at most. */
function sizeOf(name: string) {
  const longest = Math.max(...name.split(" ").map((word) => word.length));
  const most = name.length > 22 ? 3.25 : name.length > 12 ? 4 : 5.5;
  return `clamp(1.375rem, ${(100 / (longest * 0.64)).toFixed(2)}cqw, ${most}rem)`;
}

/** One name in large letters, and the others to choose from. A click on a name makes it the large one. */
export function NameStage({
  round,
  items,
  chosen,
  onChoose,
  head,
  below,
  empty,
  favorites,
  more,
  onMore,
}: {
  /** Changes with every new list, so the names come in again. */
  round: number;
  items: readonly NameItem[];
  chosen: number;
  onChoose: (index: number) => void;
  /** Stands above the name, as on a name badge. */
  head?: React.ReactNode;
  below?: React.ReactNode;
  /** Shown when there are no names yet. */
  empty?: React.ReactNode;
  favorites: Favorites;
  more: string;
  onMore: () => void;
}) {
  const [copied, setCopied] = useState<string>();
  const name = items[chosen]?.name;
  return (
    <div className={cn("grid min-h-(--side) gap-3 rounded-panel bg-brand-tint p-3 sm:gap-4 sm:p-4 @max-[60rem]:min-h-0", items.length ? "@min-[60rem]:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" : "grid-cols-[minmax(0,48rem)] justify-center sm:py-10")}>
      <div data-board className="flex min-w-0 flex-col overflow-hidden rounded-control bg-card">
        {head}
        <div className="@container grid min-h-44 flex-1 grid-cols-[minmax(0,1fr)] place-items-center px-4 py-8 text-center sm:px-8">
          {name ? (
            <div className="min-w-0 max-w-full">
              <p aria-live="polite" className="leading-[1.1] font-bold tracking-[-0.03em] text-balance break-words" style={{ fontSize: sizeOf(name) }}>
                <span className="sr-only">{name}</span>
                <Letters key={name} text={name} />
              </p>
              {below}
            </div>
          ) : (
            empty
          )}
        </div>
        <div className="flex items-center gap-2 px-3 pb-3 sm:px-4 sm:pb-4">
          {name && (
            <Button variant="amber" onClick={onMore} className="flex-1 max-sm:px-2 sm:flex-none">
              <RefreshCw strokeWidth={1.75} className="@max-[18rem]:hidden" />
              {more}
            </Button>
          )}
          {name && (
            <div className="ml-auto flex">
              <button
                type="button"
                aria-label={copied === name ? "Copied" : `Copy “${name}”`}
                title="Copy"
                onClick={() => navigator.clipboard.writeText(name).then(() => setCopied(name), () => undefined)}
                className="grid size-11 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft/70"
              >
                {copied === name ? <Check className="size-5 text-success" /> : <Copy className="size-5" strokeWidth={1.75} />}
              </button>
              <HeartButton item={name} favorites={favorites} />
            </div>
          )}
        </div>
      </div>
      {items.length > 0 && (
        <ul key={round} className="grid auto-rows-fr content-stretch gap-2 @min-[30rem]:grid-cols-2">
          {items.map((item, index) => (
            <li key={item.name} className="flex min-w-0">
              <button
                type="button"
                aria-pressed={index === chosen}
                onClick={() => onChoose(index)}
                style={{ animationDelay: `${index * 22}ms` }}
                className={cn("rise-in flex min-h-12 w-full min-w-0 items-center justify-between gap-3 rounded-control border bg-card px-4 py-1.5 text-left transition-colors duration-120 hover:border-brand-line", index === chosen ? "border-brand-line bg-brand-soft" : "border-transparent")}
              >
                <span className="min-w-0 font-semibold text-balance break-words">{item.name}</span>
                {item.note && <span className="shrink-0 text-sm text-muted-foreground">{item.note}</span>}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** The letters come in one after the other. Words stay in one piece when the line is full. */
function Letters({ text }: { text: string }) {
  const words = text.split(" ");
  return words.map((word, index) => {
    const before = words.slice(0, index).join("").length;
    return (
      <span key={index} aria-hidden>
        <span className={cn("inline-block", word.length < 18 && "whitespace-nowrap")}>
          {[...word].map((letter, at) => (
            <span key={at} className="letter-in inline-block" style={{ animationDelay: `${Math.min(14, before + at) * 24}ms` }}>
              {letter}
            </span>
          ))}
        </span>
        {index < words.length - 1 && " "}
      </span>
    );
  });
}
