"use client";

import { Check, Copy } from "lucide-react";

import { useCopy } from "@/components/text/parts";
import { cn } from "@/lib/utils";

/** The same text in several styles. A tap anywhere on a line copies it. */
export function StyleRows({ label, rows, sample, className }: { label: string; rows: readonly { name: string; text: string }[]; /** Nothing is typed yet, so this is only an example. */ sample?: boolean; className?: string }) {
  return (
    <ul aria-label={label} className={cn("grid gap-2.5", className)}>
      {rows.map((row) => (
        <StyleRow key={row.name} {...row} sample={sample} />
      ))}
    </ul>
  );
}

function StyleRow({ name, text, sample }: { name: string; text: string; sample?: boolean }) {
  const { done, copy } = useCopy(text);
  return (
    <li>
      <button type="button" onClick={copy} className={cn("group flex w-full items-center gap-4 rounded-control border px-4 py-3 text-left transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint", done ? "border-brand-line bg-brand-tint" : "border-border")}>
        <span className="min-w-0 flex-1">
          <span className="block text-sm text-muted-foreground">{name}</span>
          <span className={cn("mt-0.5 line-clamp-3 text-lead leading-8 wrap-anywhere whitespace-pre-line", sample && "text-tertiary")}>{text}</span>
        </span>
        <span className={cn("flex h-9 shrink-0 items-center gap-2 rounded-control px-3 text-sm font-medium [&_svg]:size-4.5", done ? "text-success" : "bg-brand-soft text-brand-text")}>
          {done ? <Check aria-hidden strokeWidth={2.25} /> : <Copy aria-hidden strokeWidth={1.75} />}
          <span aria-live="polite" className="max-sm:sr-only">
            {done ? "Copied" : "Copy"}
          </span>
        </span>
      </button>
    </li>
  );
}
