"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Copy } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** What the text tools have in common. */

export const card = "min-w-0 rounded-panel border border-input bg-card p-4 pt-5 md:p-6";

/**
 * A field for a longer text. It grows with what is typed, because a copy of the text lies
 * behind it and gives it its height. The copy can also color parts of the text.
 *
 * Only the field itself scrolls, never the box around it. Writing helpers such as Grammarly
 * put a layer of their own into the box, and a box that scrolls would show scrollbars for it.
 */
export function TextBox({
  label,
  hideLabel,
  value,
  onChange,
  placeholder,
  marks,
  actions,
  problem,
  note,
  mono,
  spaced,
  large,
  className,
  boxClass,
  ref,
  ...props
}: {
  label: string;
  hideLabel?: boolean;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  /** The same text again, with some of it colored. */
  marks?: React.ReactNode;
  /** Small buttons at the end of the first line. */
  actions?: React.ReactNode;
  problem?: string;
  note?: React.ReactNode;
  /** All letters have the same width, for codes. */
  mono?: boolean;
  /** Larger and further apart, for dots and dashes. */
  spaced?: boolean;
  large?: boolean;
  className?: string;
  /** The height of the box, such as "min-h-40". */
  boxClass?: string;
  ref?: React.Ref<HTMLTextAreaElement>;
} & Omit<React.ComponentProps<"textarea">, "value" | "onChange" | "placeholder" | "className">) {
  const id = useId();
  const copy = useRef<HTMLDivElement>(null);
  // The copy may get its text a moment after the field. Then it has to move to the same place again.
  useEffect(() => {
    const field = copy.current?.parentElement?.querySelector("textarea");
    if (copy.current && field) copy.current.scrollTop = field.scrollTop;
  });
  const type = cn("px-4 py-3.5 break-words whitespace-pre-wrap", mono ? cn("font-mono", spaced ? "text-[1.375rem] leading-8 font-semibold tracking-[0.1em]" : "text-[0.9375rem] leading-6.5") : large ? "text-lead leading-8" : "text-[1.0625rem] leading-7");
  return (
    <div className={cn("flex min-w-0 flex-col", className)}>
      <div className={cn("mb-2 flex min-h-9 items-center justify-between gap-3", hideLabel && !actions && "sr-only")}>
        <label htmlFor={id} className={hideLabel ? "sr-only" : "text-sm leading-5 font-medium"}>
          {label}
        </label>
        {actions && <div className="-mr-2 ml-auto flex items-center">{actions}</div>}
      </div>
      <div className={cn("relative flex max-h-120 flex-1 flex-col overflow-clip rounded-control border bg-background transition-colors duration-120 hover:border-brand-line has-[textarea:focus]:border-brand-line", problem ? "border-error" : "border-input", boxClass)}>
        {/* Its scrollbar cannot be seen, but takes the same room, so the lines break at the same words. */}
        <div ref={copy} aria-hidden className={cn(type, "min-h-0 flex-1 [scrollbar-color:transparent_transparent] overflow-x-hidden overflow-y-auto pb-4", marks ? "text-transparent" : "invisible")}>
          {marks || value}
          {/* A last empty line needs something in it to count. */}
          {"\u200b"}
        </div>
        <textarea
          ref={ref}
          id={id}
          value={value}
          placeholder={placeholder}
          spellCheck={false}
          aria-invalid={problem ? true : undefined}
          aria-describedby={problem || note ? `${id}-note` : undefined}
          onChange={(event) => onChange(event.target.value)}
          onScroll={(event) => {
            if (copy.current) copy.current.scrollTop = event.currentTarget.scrollTop;
          }}
          className={cn(type, "absolute inset-0 size-full resize-none overflow-x-hidden overflow-y-auto bg-transparent placeholder:text-tertiary focus-visible:outline-none")}
          {...props}
        />
      </div>
      {(problem || note) && (
        <p id={`${id}-note`} role={problem ? "alert" : undefined} className={cn("mt-1.5 text-sm", problem ? "text-error" : "text-muted-foreground")}>
          {problem ?? note}
        </p>
      )}
    </div>
  );
}

/** A small button next to a title. */
export function Action({ icon: Icon, children, compact, className, ...props }: { icon?: React.ComponentType<{ className?: string; strokeWidth?: number }>; children: string; /** Only the picture on a phone. */ compact?: boolean } & React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      title={compact ? children : undefined}
      className={cn("flex h-9 shrink-0 items-center gap-1.5 rounded-control px-2.5 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint disabled:pointer-events-none disabled:text-tertiary/70", className)}
      {...props}
    >
      {Icon && <Icon className="size-4.5" strokeWidth={1.75} />}
      <span className={cn(compact && "max-sm:sr-only")}>{children}</span>
    </button>
  );
}

/** Copies a text and says so until the text changes. */
export function useCopy(text?: string) {
  const [copied, setCopied] = useState<string>();
  return {
    done: text !== undefined && copied === text,
    copy: () => {
      if (text) navigator.clipboard.writeText(text).then(() => setCopied(text), () => undefined);
    },
  };
}

/** The main button of a text tool. */
export function CopyCta({ text, children = "Copy", onCopied, ...props }: { text?: string; children?: string; onCopied?: () => void } & Omit<React.ComponentProps<typeof Button>, "children">) {
  const { done, copy } = useCopy(text);
  return (
    <Button
      variant="amber"
      disabled={!text}
      onClick={() => {
        copy();
        onCopied?.();
      }}
      {...props}
    >
      {done ? <Check strokeWidth={2.25} /> : <Copy strokeWidth={1.75} />}
      <span aria-live="polite">{done ? "Copied" : children}</span>
    </Button>
  );
}

/** Large and small numbers in a side panel. */
export function Numbers({ main, rows }: { main: readonly [name: string, value: string]; rows: readonly (readonly [name: string, value: string])[] }) {
  return (
    <div>
      <p className="text-sm font-medium text-muted-foreground">{main[0]}</p>
      <p className="text-[2.75rem] leading-12 font-semibold tracking-[-0.03em] tabular-nums">{main[1]}</p>
      <dl className="mt-3 border-t">
        {rows.map(([name, value]) => (
          <div key={name} className="flex min-h-11 items-center justify-between gap-3 border-b py-2 last:border-b-0">
            <dt className="text-sm text-muted-foreground">{name}</dt>
            <dd className="text-right font-semibold tabular-nums">{value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
