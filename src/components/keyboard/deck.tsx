"use client";

import { memo } from "react";

import { silent, type Cap, type Layout, type System } from "@/lib/keyboard/layouts";
import { nameOf } from "@/lib/keyboard/names";
import { cn } from "@/lib/utils";

export type CapState = "new" | "works" | "down" | "trouble" | "missing" | "out" | "silent";

/** The upper part of a key and its edge. The edge disappears while the key is down. */
const looks: Record<CapState, readonly [edge: string, face: string]> = {
  new: ["bg-[color-mix(in_oklab,var(--tone)_30%,white)]", "bg-card text-muted-foreground"],
  works: ["bg-[color-mix(in_oklab,var(--tone)_85%,black)]", "bg-brand text-white"],
  down: ["bg-[#d9940f]", "bg-amber text-on-amber"],
  trouble: ["bg-[#8f1b12]", "bg-error text-white"],
  missing: ["bg-[#e9a79f]", "bg-error-soft text-error"],
  out: ["", "border border-dashed border-brand-line/45 text-brand-text"],
  silent: ["", "bg-card/45 text-brand-text"],
};

export interface Wave {
  id: number;
  x: number;
  y: number;
}

/** The drawing of the keyboard. All sizes are counted in keys, so it fits any screen. */
export function Deck({
  ref,
  layout,
  system,
  stateOf,
  lights,
  message,
  finished,
  waves,
  label,
}: {
  ref: React.Ref<HTMLDivElement>;
  layout: Layout;
  system: System;
  stateOf: (code: string) => CapState;
  /** The lock keys that are on. */
  lights: readonly string[];
  /** Written on the space bar. */
  message: string;
  finished: boolean;
  waves: readonly Wave[];
  /** For screen readers. */
  label: string;
}) {
  return (
    <div
      ref={ref}
      role="img"
      aria-label={label}
      data-board
      className="relative overflow-hidden rounded-panel bg-brand-soft px-2 py-3 [--u:calc((100cqw-1rem)/var(--main))] @lg:px-4 @lg:py-5 @lg:[--u:calc((100cqw-2rem)/var(--main))] @3xl:[--u:min(calc((100cqw-2rem)/var(--all)),4.125rem)] @5xl:px-6 @5xl:py-7 @5xl:[--u:min(calc((100cqw-3rem)/var(--all)),4.125rem)] @5xl:group-data-full/game:[--u:min(calc((100cqw-3rem)/var(--all)),6rem)]"
      style={{ "--main": layout.blocks[0].width, "--all": layout.width } as React.CSSProperties}
    >
      {/* Light that runs away under the keys. It only shows between them. */}
      {waves.map((wave) => (
        <span key={wave.id} aria-hidden className="key-light pointer-events-none absolute size-[calc(var(--u)*9)]" style={{ left: wave.x, top: wave.y }} />
      ))}
      <div aria-hidden className="relative flex flex-wrap justify-center gap-x-[calc(var(--u)*0.25)] gap-y-[calc(var(--u)*0.4)] @3xl:flex-nowrap">
        {layout.blocks.map((block) => (
          <div key={block.id} className={cn("relative shrink-0", block.id === "main" && "max-w-full")} style={{ width: `calc(var(--u) * ${block.width})`, height: `calc(var(--u) * ${layout.height})` }}>
            {block.caps.map((cap) => (
              <Key
                key={cap.code}
                cap={cap}
                system={system}
                state={silent.has(cap.code) ? "silent" : stateOf(cap.code)}
                light={/Lock$/.test(cap.code) ? lights.includes(cap.code) : undefined}
                message={cap.code === "Space" ? message : undefined}
                hop={finished ? Math.round((cap.x + (block.id === "main" ? 0 : block.id === "arrows" ? 15 : 18.5)) * 26 + cap.y * 34) : undefined}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

const Key = memo(function Key({ cap, system, state, light, message, hop }: { cap: Cap; system: System; state: CapState; light?: boolean; message?: string; hop?: number }) {
  const { label, short, upper } = nameOf(cap.code, system);
  const [edge, face] = looks[state];
  const flat = state === "out" || state === "silent";
  const word = label.length > 1;
  return (
    <span
      data-code={cap.code}
      data-state={state}
      className={cn("absolute p-[calc(var(--u)*0.045)]", hop !== undefined && "key-hop")}
      style={{ left: `calc(var(--u) * ${cap.x})`, top: `calc(var(--u) * ${cap.y})`, width: `calc(var(--u) * ${cap.w})`, height: `calc(var(--u) * ${cap.h})`, animationDelay: hop === undefined ? undefined : `${hop}ms` }}
    >
      <span className={cn("block h-full rounded-[calc(var(--u)*0.11)] transition-colors duration-200", edge)}>
        <span
          className={cn(
            "relative flex flex-col items-center justify-center overflow-hidden rounded-[inherit] font-medium whitespace-nowrap",
            // Down at once, and up again a little slower.
            state === "down" ? "transition-none" : "transition-[background-color,color,translate] duration-200",
            flat ? "h-full" : "h-[calc(100%-var(--u)*0.07)]",
            state === "down" && "translate-y-[calc(var(--u)*0.07)]",
            // On a phone the letters fill more of a key, so they can still be read.
            word
              ? "text-[min(max(min(var(--u)*0.39,0.5rem),var(--u)*0.215),0.875rem)]"
              : cap.h < 0.6
                ? "text-[clamp(0.375rem,calc(var(--u)*0.28),1.0625rem)]"
                : "text-[clamp(0.5625rem,calc(var(--u)*0.3),1.1875rem)]",
            // After the size, which would bring a line height of its own.
            "leading-none",
            face,
          )}
        >
          {message ? (
            <span className="text-[min(max(min(var(--u)*0.47,0.625rem),var(--u)*0.25),1.0625rem)] font-semibold">{message}</span>
          ) : (
            <>
              {upper && cap.h === 1 && <span className="mb-[calc(var(--u)*0.09)] text-[0.78em] opacity-80 @max-2xl:hidden">{upper}</span>}
              <span className={cn(short && "@max-4xl:hidden")}>{label}</span>
              {short && <span className="@4xl:hidden">{short}</span>}
            </>
          )}
          {light !== undefined && <span className={cn("absolute top-[12%] right-[12%] size-[calc(var(--u)*0.1)] rounded-full transition-colors duration-120", light ? "bg-[#3ddc84]" : "bg-current opacity-20")} />}
        </span>
      </span>
    </span>
  );
});

/** One or more keys in a line of text. */
export function MiniKeys({ codes, system, down, done }: { codes: readonly string[]; system: System; down: readonly string[]; done?: boolean }) {
  return (
    <span className="flex flex-wrap gap-1">
      {codes.map((code) => {
        const { label, short } = nameOf(code, system);
        return (
          <span
            key={code}
            className={cn(
              "grid h-8 min-w-8 place-items-center rounded-chip border px-2 text-sm font-medium transition-colors duration-120",
              down.includes(code) ? "border-amber bg-amber text-on-amber" : done ? "border-brand-line/40 bg-brand-soft text-brand-text" : "border-input bg-card text-muted-foreground",
            )}
          >
            {short ?? label}
          </span>
        );
      })}
    </span>
  );
}
