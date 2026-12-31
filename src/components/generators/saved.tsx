"use client";

import { Heart, X } from "lucide-react";

import { Panel } from "@/components/generators/parts";
import { ResetButton } from "@/components/time/parts";
import { CopyButton } from "@/components/units/parts";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

const MOST = 200;

function read(text: string | null): string[] {
  try {
    const kept: unknown = JSON.parse(text ?? "[]");
    return Array.isArray(kept) ? kept.filter((item): item is string => typeof item === "string").slice(0, MOST) : [];
  } catch {
    return [];
  }
}

/** A list of favorites that stays in this browser. */
export function useFavorites(key: string) {
  const [text, save] = useSaved(key);
  const list = read(text);
  return {
    list,
    has: (item: string) => list.includes(item),
    toggle: (item: string) => {
      const next = list.includes(item) ? list.filter((other) => other !== item) : [item, ...list].slice(0, MOST);
      save(next.length ? JSON.stringify(next) : null);
    },
    clear: () => save(null),
  };
}
export type Favorites = ReturnType<typeof useFavorites>;

export function HeartButton({ item, favorites, className }: { item: string; favorites: Favorites; className?: string }) {
  const on = favorites.has(item);
  return (
    <button
      type="button"
      aria-pressed={on}
      aria-label={`Keep “${item}”`}
      title={on ? "Kept. Click to remove." : "Keep"}
      onClick={() => favorites.toggle(item)}
      className={cn("grid size-11 shrink-0 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft/70", className)}
    >
      <Heart key={String(on)} className={cn("size-5", on && "bump fill-current")} strokeWidth={1.75} />
    </button>
  );
}

/** What was kept, with a button to copy everything. */
export function KeptPanel({ title, empty, favorites, large }: { title: string; empty: string; favorites: Favorites; /** One long line each, for questions. */ large?: boolean }) {
  const { list, toggle, clear } = favorites;
  return (
    <Panel
      title={list.length ? `${title} (${list.length})` : title}
      actions={
        list.length > 0 && (
          <>
            <CopyButton text={list.join("\n")} label="Copy the list" />
            <ResetButton onClick={clear}>Clear</ResetButton>
          </>
        )
      }
    >
      {list.length === 0 ? (
        <p className="mt-1 text-muted-foreground">{empty}</p>
      ) : (
        <ul className={cn("mt-3", large ? "" : "flex flex-wrap gap-2")}>
          {list.map((item) => (
            <li key={item} className={cn("flex items-center", large ? "min-h-13 justify-between gap-4 border-b py-1.5 last:border-b-0" : "h-11 rounded-control bg-brand-tint pl-3.5")}>
              <span className={cn("min-w-0 break-words", !large && "font-semibold")}>{item}</span>
              <button type="button" aria-label={`Remove “${item}”`} onClick={() => toggle(item)} className="grid size-11 shrink-0 place-items-center rounded-control text-tertiary transition-colors duration-120 hover:text-foreground">
                <X className="size-4.5" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}
