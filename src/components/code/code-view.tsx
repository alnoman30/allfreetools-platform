"use client";

import { useDeferredValue, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronLeft, ChevronRight, ChevronsDownUp, ChevronsUpDown, Search, X } from "lucide-react";

import { CopyButton } from "@/components/units/parts";
import { colorize, pathOf, type Line, type Paint } from "@/lib/code/xml";
import { cn } from "@/lib/utils";

const ROW = 24;
/** Rows that are drawn above and below the ones in sight. */
const SPARE = 20;
/** Nobody reads further to the right, and a picture inside of XML can have a million letters. */
const WIDEST = 2000;
const MOST_FOUND = 5000;

const paints: Record<Paint, string> = {
  sign: "text-tertiary",
  name: "font-semibold text-brand-text",
  attribute: "text-[#8a5300]",
  value: "text-[#0f7038]",
  text: "text-foreground",
  quiet: "text-tertiary",
};

const many = (count: number, one: string) => `${count.toLocaleString("en-US")} ${one}${count === 1 ? "" : "s"}`;

const iconButton = "grid size-9 shrink-0 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-tint disabled:pointer-events-none disabled:text-tertiary/60";

/**
 * Lines of code that can be folded and searched. Only the lines in sight are in the page,
 * so a file with half a million lines scrolls as easily as one with fifty.
 */
export function CodeView({ lines, indent, className }: { lines: readonly Line[]; indent: string; className?: string }) {
  const frame = useRef<HTMLDivElement>(null);
  const [view, setView] = useState({ top: 0, height: 480 });
  const [folds, setFolds] = useState<{ of: readonly Line[]; closed: ReadonlySet<number> }>({ of: lines, closed: new Set() });
  const [chosen, setChosen] = useState<{ of: readonly Line[]; line: number }>();
  const [typed, setTyped] = useState("");
  const [hit, setHit] = useState(0);
  const query = useDeferredValue(typed).toLowerCase();

  // A new text has nothing folded and nothing chosen.
  const closed = folds.of === lines ? folds.closed : none;
  const active = chosen?.of === lines ? chosen.line : undefined;

  const rows = useMemo(() => {
    const open: number[] = [];
    for (let index = 0; index < lines.length; index++) {
      open.push(index);
      const { end } = lines[index];
      if (end !== undefined && closed.has(index)) index = end;
    }
    return open;
  }, [lines, closed]);
  const widest = useMemo(() => Math.min(WIDEST, lines.reduce((most, { text, depth }) => Math.max(most, text.length + depth * (indent === "\t" ? 4 : indent.length)), 0)), [lines, indent]);
  const found = useMemo(() => search(lines, query), [lines, query]);
  const foldable = useMemo(() => lines.some(({ end }, index) => end !== undefined && index > 0), [lines]);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setView({ top: element.scrollTop, height: element.clientHeight }));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const gutter = String(lines.length).length;
  const first = Math.max(0, Math.floor(view.top / ROW) - SPARE);
  const last = Math.min(rows.length, Math.ceil((view.top + view.height) / ROW) + SPARE);

  const fold = (line: number, shut: boolean) => {
    const next = new Set(closed);
    if (shut) next.add(line);
    else next.delete(line);
    setFolds({ of: lines, closed: next });
  };
  const show = (line: number, among: readonly number[]) => {
    const element = frame.current;
    const row = lowerBound(among, line);
    if (!element) return;
    if (row * ROW < element.scrollTop || (row + 1) * ROW > element.scrollTop + element.clientHeight) element.scrollTop = Math.max(0, row * ROW - element.clientHeight / 3);
  };
  const choose = (line: number) => {
    setChosen({ of: lines, line });
    show(line, rows);
  };

  /** Goes to a place that was found, and opens everything it is folded into. */
  function goTo(next: number, places = found) {
    if (!places.length) return;
    const index = (next + places.length) % places.length;
    const line = places[index];
    setHit(index);
    setChosen({ of: lines, line });
    const around = [...closed].filter((start) => start < line && line <= lines[start].end!);
    if (around.length) {
      setFolds({ of: lines, closed: new Set([...closed].filter((start) => !around.includes(start))) });
      // The rows have to be there before we can scroll to them.
      requestAnimationFrame(() => frame.current?.querySelector(`[data-line="${line}"]`)?.scrollIntoView({ block: "center" }));
    } else show(line, rows);
  }

  /** Folds the first level that has several tags next to each other, so they can be seen side by side. */
  const foldAll = () => {
    const levels = new Map<number, number[]>();
    lines.forEach(({ end, depth }, index) => {
      if (end === undefined || !depth) return;
      const level = levels.get(depth);
      if (level) level.push(index);
      else levels.set(depth, [index]);
    });
    const depths = [...levels.keys()].sort((a, b) => a - b);
    const level = depths.find((depth) => levels.get(depth)!.length > 1) ?? depths[0];
    setFolds({ of: lines, closed: new Set(levels.get(level)) });
    frame.current?.scrollTo(0, 0);
  };

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.target !== frame.current) return;
    const now = active === undefined ? -1 : lowerBound(rows, active);
    const move = { ArrowDown: now + 1, ArrowUp: now - 1, Home: 0, End: rows.length - 1 }[event.key];
    if (move !== undefined) choose(rows[Math.min(rows.length - 1, Math.max(0, move))]);
    else if (active !== undefined && lines[active].end !== undefined && (event.key === "ArrowLeft" || event.key === "ArrowRight")) fold(active, event.key === "ArrowLeft");
    else return;
    event.preventDefault();
  }

  const path = active === undefined ? "" : pathOf(lines[active].node);

  return (
    <div className={cn("flex min-h-0 flex-col overflow-hidden rounded-control border border-input bg-background", className)}>
      <div className="flex h-11 shrink-0 items-center gap-1 border-b pr-1 pl-3">
        <Search aria-hidden className="size-4.5 shrink-0 text-tertiary" strokeWidth={1.75} />
        <input
          type="text"
          aria-label="Find in the result"
          placeholder="Find a tag or a word"
          autoComplete="off"
          spellCheck={false}
          value={typed}
          onChange={(event) => {
            setTyped(event.target.value);
            setHit(0);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") {
              // In a large file the search can be a moment behind the typing.
              const now = typed.toLowerCase() === query ? found : search(lines, typed.toLowerCase());
              goTo(active === now[hit] ? hit + (event.shiftKey ? -1 : 1) : hit, now);
            }
            if (event.key === "Escape") setTyped("");
          }}
          className="h-full min-w-0 flex-1 bg-transparent px-1.5 text-sm placeholder:text-tertiary focus-visible:outline-none"
        />
        {query && (
          <>
            <span role="status" className="shrink-0 text-sm text-muted-foreground tabular-nums">
              {found.length ? `${Math.min(hit + 1, found.length).toLocaleString("en-US")} of ${found.length.toLocaleString("en-US")}${found.length === MOST_FOUND ? "+" : ""}` : "Not found"}
            </span>
            <button type="button" aria-label="Find the one before" disabled={!found.length} onClick={() => goTo(hit - 1)} className={iconButton}>
              <ChevronLeft className="size-4.5 rotate-90" />
            </button>
            <button type="button" aria-label="Find the next one" disabled={!found.length} onClick={() => goTo(active === found[hit] ? hit + 1 : hit)} className={iconButton}>
              <ChevronLeft className="size-4.5 -rotate-90" />
            </button>
            <button type="button" aria-label="Stop searching" onClick={() => setTyped("")} className={iconButton}>
              <X className="size-4.5" strokeWidth={1.75} />
            </button>
          </>
        )}
        {foldable && (
          <button type="button" onClick={() => (closed.size ? setFolds({ of: lines, closed: none }) : foldAll())} className="flex h-9 shrink-0 items-center gap-1.5 rounded-control px-2.5 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint">
            {closed.size ? <ChevronsUpDown aria-hidden className="size-4" /> : <ChevronsDownUp aria-hidden className="size-4" />}
            <span className={cn(query && "max-sm:sr-only")}>{closed.size ? "Open all" : "Fold"}</span>
          </button>
        )}
      </div>

      <div
        ref={frame}
        role="group"
        aria-label={`The result, ${many(lines.length, "line")}. Use the arrow keys to go through it.`}
        tabIndex={0}
        data-lenis-prevent
        onScroll={(event) => setView({ top: event.currentTarget.scrollTop, height: event.currentTarget.clientHeight })}
        onKeyDown={onKeyDown}
        className="relative min-h-0 flex-auto overflow-auto font-mono text-[0.84375rem] [scrollbar-width:thin] focus-visible:-outline-offset-2"
      >
        <div className="relative min-w-full" style={{ height: rows.length * ROW + 16, width: `${widest + gutter + 6}ch`, tabSize: 4 }}>
          {rows.slice(first, last).map((line, index) => {
            const { text, depth, state, end } = lines[line];
            const shut = end !== undefined && closed.has(line);
            return (
              <div
                key={line}
                data-line={line}
                onClick={() => window.getSelection()?.isCollapsed !== false && setChosen({ of: lines, line })}
                className={cn("absolute flex w-full items-center whitespace-pre", line === active ? "bg-amber/20" : "hover:bg-brand-tint/70")}
                style={{ top: (first + index) * ROW + 8, height: ROW }}
              >
                <span className={cn("sticky left-0 z-1 flex h-full shrink-0 items-center justify-end border-r bg-subtle pr-5 pl-2 text-tertiary tabular-nums select-none", end !== undefined && "pr-0")} style={{ width: `calc(${Math.max(2, gutter)}ch + 2.25rem)` }}>
                  {line + 1}
                  {end !== undefined && (
                    <button
                      type="button"
                      tabIndex={-1}
                      aria-label={`${shut ? "Open" : "Fold"} line ${line + 1}`}
                      aria-expanded={!shut}
                      onClick={(event) => {
                        event.stopPropagation();
                        fold(line, !shut);
                      }}
                      className="grid h-full w-5 place-items-center text-muted-foreground hover:text-foreground"
                    >
                      {shut ? <ChevronRight className="size-3.5" /> : <ChevronDown className="size-3.5" />}
                    </button>
                  )}
                </span>
                <span className="pl-3">
                  {indent.repeat(depth)}
                  <Painted text={text} state={state} query={query} />
                  {shut && (
                    <>
                      <span className="mx-1 rounded-[4px] bg-brand-soft px-1.5 py-0.5 text-xs text-brand-text">{many(end - line - 1, "line")}</span>
                      <Painted text={lines[end].text} state="" query="" />
                    </>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center gap-2 border-t pr-1 pl-3 text-sm">
        <p aria-live="polite" title={path} className={cn("min-w-0 flex-1 truncate text-left", path ? "font-mono text-[0.8125rem]" : "text-tertiary")} dir={path ? "rtl" : undefined}>
          {path ? <bdi dir="ltr">{path}</bdi> : "Tap a line to see its path"}
        </p>
        {path && <CopyButton text={path} label="Copy the path" />}
      </div>
    </div>
  );
}
const none: ReadonlySet<number> = new Set();

function search(lines: readonly Line[], query: string) {
  const places: number[] = [];
  if (query) for (let index = 0; index < lines.length && places.length < MOST_FOUND; index++) if (lines[index].text.toLowerCase().includes(query)) places.push(index);
  return places;
}

/** Where a line stands among the rows that are open, or where it would stand. */
function lowerBound(rows: readonly number[], line: number) {
  let low = 0;
  let high = rows.length;
  while (low < high) {
    const middle = (low + high) >> 1;
    if (rows[middle] < line) low = middle + 1;
    else high = middle;
  }
  return low;
}

export function Painted({ text, state, query, limit = WIDEST }: { text: string; state: Line["state"]; query: string; limit?: number }) {
  const long = text.length > limit;
  const { parts } = colorize(long ? text.slice(0, limit) : text, state);
  return (
    <>
      {parts.map(([paint, part], index) => (
        <span key={index} className={paints[paint]}>
          {query ? <Found text={part} query={query} /> : part}
        </span>
      ))}
      {long && <span className="ml-2 text-tertiary select-none">… {(text.length - limit).toLocaleString("en-US")} more characters</span>}
    </>
  );
}

function Found({ text, query }: { text: string; query: string }) {
  const parts: React.ReactNode[] = [];
  const small = text.toLowerCase();
  // Some letters get longer when they are made small. Then the places would be wrong.
  if (small.length !== text.length) return text;
  let at = 0;
  for (let place = small.indexOf(query); place >= 0; place = small.indexOf(query, at)) {
    parts.push(
      text.slice(at, place),
      <mark key={place} className="rounded-[2px] bg-amber text-on-amber">
        {text.slice(place, place + query.length)}
      </mark>,
    );
    at = place + query.length;
  }
  return parts.length ? [...parts, text.slice(at)] : text;
}
