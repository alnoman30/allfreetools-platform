"use client";
/* eslint-disable @next/next/no-img-element -- these are pictures in memory, not on a server */

import { Download, X } from "lucide-react";

import { errorText, type PictureItem } from "@/components/image/picture-store";
import { save, type Pictures } from "@/components/image/use-pictures";
import { formatBytes } from "@/lib/format";
import { cn } from "@/lib/utils";

const button = "grid size-11 shrink-0 place-items-center rounded-control text-tertiary transition-colors duration-120 hover:bg-brand-soft hover:text-brand-text";

export function PictureList({ pictures, nameOf }: { pictures: Pictures; nameOf: (item: PictureItem) => string }) {
  const { items, current, choose, remove } = pictures;
  return (
    // Lenis leaves this list alone, so it can scroll by itself.
    <ul data-lenis-prevent={items.length > 6 ? true : undefined} aria-label="Your pictures" className="max-h-112 overflow-y-auto">
      {items.map((item) => {
        const { result } = item;
        const active = item === current && items.length > 1;
        return (
          <li key={item.id} className={cn("flex items-center gap-1 border-t pr-2 transition-colors duration-120", active ? "bg-brand-tint" : "hover:bg-subtle")}>
            <button type="button" aria-pressed={active} onClick={() => choose(item.id)} className="flex min-w-0 flex-1 items-center gap-3 py-2.5 pl-3 text-left md:gap-4 md:pl-4">
              <span className={cn("grid size-13 shrink-0 place-items-center overflow-hidden rounded-control bg-muted", result?.source.transparent && "checkers")}>
                {result && <img src={result.thumbUrl} alt="" className="size-full object-cover" />}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate leading-5 font-medium">{item.file.name}</span>
                {item.state === "failed" ? (
                  <span className="block text-sm text-error">{errorText[item.error ?? "crashed"]}</span>
                ) : (
                  <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-tertiary">
                    <span className="inline-flex h-6 font-narrow leading-6 font-semibold tabular-nums">
                      <span className="sr-only">From </span>
                      <span className="joint-in rounded-l-chip bg-family-image-soft pr-2.75 pl-2 text-family-image">{formatBytes(item.file.size)}</span>
                      <span className="sr-only"> to </span>
                      <span className={cn("joint-out -ml-1 min-w-14 rounded-r-chip bg-family-image pr-2 pl-2.75 text-primary-foreground", item.state === "working" && "animate-pulse")}>
                        {result ? formatBytes(result.blob.size) : "…"}
                      </span>
                    </span>
                    {result && (
                      <span className="max-md:hidden">
                        {result.width} × {result.height}
                      </span>
                    )}
                    {result?.untouched && <span className="max-md:hidden">Already small</span>}
                  </span>
                )}
              </span>
            </button>
            {result && (
              <button type="button" aria-label={`Download ${nameOf(item)}`} title="Download" onClick={() => save(result.blob, nameOf(item))} className={button}>
                <Download className="size-5" strokeWidth={1.75} />
              </button>
            )}
            <button type="button" aria-label={`Remove ${item.file.name}`} title="Remove" onClick={() => remove(item.id)} className={button}>
              <X className="size-5" strokeWidth={1.75} />
            </button>
          </li>
        );
      })}
    </ul>
  );
}
