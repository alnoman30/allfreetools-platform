import { memo } from "react";

import { cellKey, patterns, type Pattern } from "@/lib/education/table";
import { cn } from "@/lib/utils";

export interface Place {
  a: number;
  b: number;
}

/** What one gap looks like, and what happens in it. */
export interface Gap {
  value: string;
  state: "open" | "wrong" | "right";
}

/**
 * The chart itself. The chosen answer is the corner of a field that begins at the top left:
 * 7 rows with 8 numbers in each are 56 numbers.
 */
export function TimesTable({
  size,
  at,
  pattern,
  onPoint,
  onHold,
  gaps,
  gapOf,
  onType,
}: {
  size: number;
  /** Nothing is chosen while people fill in the gaps. */
  at?: Place;
  pattern: Pattern;
  onPoint?: (place: Place) => void;
  onHold?: (place: Place) => void;
  gaps?: ReadonlySet<number>;
  gapOf?: (key: number) => Gap;
  onType?: (place: Place, value: string, field: HTMLInputElement) => void;
}) {
  const numbers = Array.from({ length: size }, (_, index) => index + 1);
  const fits = patterns.find(({ value }) => value === pattern)!.fits;
  const answer = at && at.a * at.b;
  /** With nothing left to type in, the chart itself takes the keyboard, so that it can still be scrolled. */
  const filled = !!gaps && !!gapOf && [...gaps].every((key) => gapOf(key).state === "right");
  const find = (target: EventTarget) => {
    const cell = target instanceof Element ? target.closest<HTMLElement>("[data-a]") : null;
    return cell ? { a: Number(cell.dataset.a), b: Number(cell.dataset.b) } : undefined;
  };
  return (
    <div className="@container/chart min-w-0">
      <div tabIndex={gaps && !filled ? undefined : 0} role="group" aria-label={gaps ? "Chart with gaps" : "Chart. The arrow keys move to another answer."} className="overflow-x-auto rounded-control" data-lenis-prevent={size > 12 || undefined}>
        <table
          onPointerOver={(event) => {
            const place = event.pointerType === "mouse" ? find(event.target) : undefined;
            if (place) onPoint?.(place);
          }}
          onClick={(event) => {
            const place = find(event.target);
            if (place) onHold?.(place);
          }}
          // --c is the width of a column. On a phone, a large chart and one with gaps can be moved sideways.
          style={{ "--n": size + 1, "--c": `max(${gaps ? "2.5rem" : size > 12 ? "1.875rem" : "0px"}, calc(100cqw / ${size + 1}))` } as React.CSSProperties}
          className={cn("w-[calc(var(--c)*var(--n))] table-fixed border-separate border-spacing-px text-center tabular-nums select-none", "text-[clamp(0.625rem,calc(var(--c)*0.36),1.25rem)] leading-none", !gaps && "cursor-pointer")}
        >
          <thead>
            <tr>
              <td className="sticky left-0 z-10 rounded-[3px] bg-brand-soft font-semibold text-brand-text">×</td>
              {numbers.map((b) => (
                <th key={b} scope="col" className={cn("h-[clamp(1.5rem,calc(var(--c)*0.62),3.25rem)] rounded-[3px] font-semibold transition-colors duration-120", at?.b === b ? "bg-brand text-white" : "bg-brand-soft text-brand-text")}>
                  {b}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {numbers.map((a) => (
              <tr key={a}>
                <th scope="row" className={cn("sticky left-0 z-10 h-[clamp(1.5rem,calc(var(--c)*0.62),3.25rem)] rounded-[3px] font-semibold transition-colors duration-120", at?.a === a ? "bg-brand text-white" : "bg-[color-mix(in_oklab,var(--tone)_14%,white)] text-brand-text")}>
                  {a}
                </th>
                {numbers.map((b) => {
                  const key = cellKey(a, b);
                  if (gaps?.has(key) && gapOf) return <GapCell key={b} a={a} b={b} {...gapOf(key)} onType={onType} />;
                  const corner = at?.a === a && at.b === b;
                  const inside = !!at && a <= at.a && b <= at.b;
                  return <Cell key={b} a={a} b={b} look={corner ? "corner" : inside ? "inside" : fits(a, b) ? "pattern" : "plain"} twin={!corner && a * b === answer} />;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

const looks = {
  corner: "bg-amber font-semibold text-on-amber",
  inside: "bg-[color-mix(in_oklab,var(--tone)_20%,white)] text-foreground",
  pattern: "bg-amber/35 font-medium text-foreground",
  plain: "bg-subtle text-foreground",
} as const;

const Cell = memo(function Cell({ a, b, look, twin }: { a: number; b: number; look: keyof typeof looks; twin: boolean }) {
  return (
    <td data-a={a} data-b={b} className={cn("rounded-[3px] transition-colors duration-120", looks[look], twin && "font-semibold inset-ring-2 inset-ring-[#d99a1c]")}>
      {a * b}
    </td>
  );
});

const GapCell = memo(function GapCell({ a, b, value, state, onType }: { a: number; b: number; onType?: (place: Place, value: string, field: HTMLInputElement) => void } & Gap) {
  if (state === "right") return <td className="pop-in rounded-[3px] bg-[#dff3e4] font-semibold text-[#14663a]">{value}</td>;
  return (
    <td className="p-0">
      <input
        aria-label={`${a} times ${b}`}
        inputMode="numeric"
        autoComplete="off"
        maxLength={3}
        data-gap={b}
        value={value}
        aria-invalid={state === "wrong" || undefined}
        onFocus={(event) => event.target.select()}
        onChange={(event) => onType?.({ a, b }, event.target.value.replace(/\D/g, ""), event.target)}
        onKeyDown={(event) => {
          const way = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 1, ArrowUp: -1, Enter: 1 }[event.key];
          const table = event.currentTarget.closest("table");
          if (!way || !table) return;
          const all = [...table.querySelectorAll<HTMLInputElement>("input[data-gap]")];
          const line = event.key === "ArrowDown" || event.key === "ArrowUp" ? all.filter((field) => field.dataset.gap === String(b)) : all;
          event.preventDefault();
          line[line.indexOf(event.currentTarget) + way]?.focus();
        }}
        className={cn("block h-[clamp(1.5rem,calc(var(--c)*0.62),3.25rem)] w-full rounded-[3px] border bg-card text-center font-semibold focus:border-2 focus-visible:outline-none", state === "wrong" ? "jolt border-error bg-error-soft text-error" : "border-brand-line/50 focus:border-brand-line")}
      />
    </td>
  );
});
