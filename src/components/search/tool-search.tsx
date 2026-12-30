"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { CornerDownLeft, FileUp, Search } from "lucide-react";

import { HERO_SEARCH_ID } from "@/components/search/search-provider";
import { IconTile } from "@/components/tools/icon-tile";
import { IOPair } from "@/components/tools/io-pair";
import { PlanBadge } from "@/components/tools/plan-badge";
import { Button } from "@/components/ui/button";
import { ToolLink } from "@/components/tools/tool-link";
import type { Tool } from "@/data/types";
import { useRecentTools } from "@/lib/recent-tools";
import { fileExtension, searchTools, toolsForExtension } from "@/lib/search";
import { getTool, liveTools, plural, toolCount, toolHref } from "@/lib/tools";
import { cn } from "@/lib/utils";

const MAX_RESULTS = 7;
const QUICK_WORDS = ["calculator", "converter", "image", "game"];

interface Group {
  label: string;
  note?: string;
  tools: readonly Tool[];
}

/**
 * The tool finder. Type a task, a format or a name, or drop a file to see what
 * works with it. A dropped file is judged by its extension on this device.
 */
export function ToolSearch({ variant, onDone, className }: { variant: "hero" | "dialog"; onDone?: () => void; className?: string }) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const recent = useRecentTools();

  const [query, setQuery] = useState("");
  const [fileName, setFileName] = useState<string | null>(null);
  const [open, setOpen] = useState(variant === "dialog");
  const [active, setActive] = useState(-1);
  const [dragging, setDragging] = useState(false);

  const text = query.trim();
  const matches = useMemo(() => {
    if (text) return searchTools(text).tools;
    if (fileName !== null) return toolsForExtension(fileExtension(fileName));
    return [];
  }, [text, fileName]);

  const groups: Group[] = [];
  if (text || fileName !== null) {
    const label = text ? `${plural(matches.length, "tool")} for “${text}”` : `Tools that take this file`;
    if (matches.length) groups.push({ label, tools: matches.slice(0, MAX_RESULTS) });
  } else {
    const used = recent.items.flatMap(({ id }) => getTool(id) ?? []).slice(0, 3);
    if (used.length) groups.push({ label: "Used recently", note: "Saved only in this browser", tools: used });
    groups.push({
      label: "Good places to start",
      tools: liveTools.filter((tool) => !used.includes(tool)).slice(0, used.length ? 4 : 6),
    });
  }
  const options = groups.flatMap((group) => group.tools);
  const current = active < options.length ? active : -1;
  const optionId = (index: number) => `${listId}-${index}`;
  const allResults = text ? `/tools/?q=${encodeURIComponent(text)}` : `/tools/?type=${encodeURIComponent(fileExtension(fileName ?? ""))}`;

  useEffect(() => {
    listRef.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
  }, [current]);

  function done() {
    setOpen(variant === "dialog");
    setQuery("");
    setFileName(null);
    setActive(-1);
    inputRef.current?.blur();
    onDone?.();
  }

  function go(href: string) {
    router.push(href);
    done();
  }

  function changeQuery(value: string) {
    setQuery(value);
    setFileName(null);
    setActive(value.trim() ? 0 : -1);
    setOpen(true);
  }

  function takeFile(file: File | undefined) {
    if (!file) return;
    setQuery("");
    setFileName(file.name);
    setActive(0);
    setOpen(true);
    inputRef.current?.focus();
  }

  function submit() {
    if (text || fileName !== null) go(allResults);
    else {
      inputRef.current?.focus();
      setOpen(true);
    }
  }

  function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!open) setOpen(true);
      if (!options.length) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive(current === -1 && step === -1 ? options.length - 1 : (current + step + options.length) % options.length);
    } else if (event.key === "Enter" && open && options[current]) {
      event.preventDefault();
      const tool = options[current];
      // See components/tools/tool-link.tsx.
      if (tool.isolated) location.assign(toolHref(tool));
      else go(toolHref(tool));
    } else if (event.key === "Escape" && variant === "hero" && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  const isDialog = variant === "dialog";
  const nothing = Boolean(text) && !matches.length;

  return (
    <div
      className={cn("on-light relative text-foreground", isDialog && "flex min-h-0 flex-1 flex-col", className)}
      onBlur={(event) => {
        if (!isDialog && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onDragOver={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setDragging(false);
      }}
      onDrop={(event) => {
        if (!event.dataTransfer.types.includes("Files")) return;
        event.preventDefault();
        setDragging(false);
        takeFile(event.dataTransfer.files[0]);
      }}
    >
      <form
        role="search"
        aria-label="Tools"
        action="/tools/"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className={cn(
          "flex items-center bg-background",
          isDialog
            ? "h-15 shrink-0 gap-3 border-b pr-2 pl-5 md:h-17 md:pr-4"
            : "h-17 gap-4 rounded-panel pr-3 pl-6 lg:h-19 has-[input:focus-visible]:outline-4 has-[input:focus-visible]:outline-offset-0 has-[input:focus-visible]:outline-amber",
          dragging && "outline-4 outline-amber",
        )}
      >
        <Search aria-hidden className="size-6 shrink-0 text-brand-text" strokeWidth={1.75} />
        <input
          ref={inputRef}
          id={isDialog ? undefined : HERO_SEARCH_ID}
          type="search"
          name="q"
          role="combobox"
          aria-label="What do you need to do?"
          aria-expanded={open && options.length > 0}
          aria-controls={listId}
          aria-activedescendant={open && current >= 0 ? optionId(current) : undefined}
          aria-autocomplete="list"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="none"
          spellCheck={false}
          enterKeyHint="search"
          placeholder={dragging ? "Drop the file to see what works with it" : isDialog ? "What do you need to do?" : undefined}
          value={query}
          onChange={(event) => changeQuery(event.target.value)}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className={cn(
            "h-full min-w-0 flex-1 bg-transparent placeholder:text-tertiary placeholder:opacity-100 focus-visible:outline-none",
            isDialog ? "text-lg" : "peer text-lead",
          )}
        />
        {!isDialog && !query && !dragging && (
          <span aria-hidden className="pointer-events-none absolute left-16 text-lead text-tertiary">
            What do you need to do?
          </span>
        )}
        {isDialog ? (
          <Button type="button" variant="ghost" size="sm" onClick={onDone}>
            Close
          </Button>
        ) : (
          <>
            <KeyCap className="px-2">Ctrl K</KeyCap>
            <Button type="submit" variant="amber" className="lg:h-13 lg:px-7">
              Search
            </Button>
          </>
        )}
      </form>

      <p role="status" className="sr-only">
        {open && (text || fileName !== null) ? `${plural(matches.length, "tool")} found` : ""}
      </p>

      {open && (
        <div
          ref={isDialog ? undefined : fitBelow}
          // Keep the field focused while people use the panel with a mouse.
          onMouseDown={(event) => event.preventDefault()}
          className={cn(
            "flex flex-col bg-background",
            isDialog ? "min-h-0 flex-1 rounded-b-panel" : "absolute inset-x-0 top-full z-30 mt-2 max-h-[clamp(14rem,var(--room,70dvh),32rem)] rounded-panel shadow-overlay",
          )}
        >
          <div data-lenis-prevent className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-2 md:p-3">
            {fileName !== null && (
              <div className="mb-2 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-control bg-accent px-3 py-3">
                <FileUp aria-hidden className="size-5.5 text-brand-text" strokeWidth={1.75} />
                <p className="min-w-0 flex-1 text-sm">
                  <span className="block truncate text-base font-medium">{fileName}</span>
                  {matches.length === 0 ? "No tool takes this file yet." : matches.length === 1 ? "1 tool works with this file." : `${matches.length} tools work with this file.`} It has not
                  been uploaded.
                </p>
                <Button type="button" variant="ghost" size="sm" onClick={() => changeQuery("")}>
                  Remove file
                </Button>
              </div>
            )}

            <div ref={listRef} id={listId} role="listbox" aria-label="Tools">
              {groups.map((group, groupIndex) => {
                const offset = groups.slice(0, groupIndex).reduce((sum, { tools }) => sum + tools.length, 0);
                const labelId = `${listId}-group-${groupIndex}`;
                return (
                  <div key={group.label} role="group" aria-labelledby={labelId} className="not-first:mt-3">
                    <div className="flex items-center justify-between px-3 py-2 text-sm text-tertiary">
                      <span id={labelId} className="min-w-0 truncate font-medium">
                        {group.label}
                      </span>
                      {group.note && <span className="shrink-0 pl-4">{group.note}</span>}
                    </div>
                    {group.tools.map((tool, index) => (
                      <ToolOption
                        key={tool.category + tool.slug}
                        id={optionId(offset + index)}
                        tool={tool}
                        active={offset + index === current}
                        onHover={() => setActive(offset + index)}
                        onOpen={done}
                      />
                    ))}
                  </div>
                );
              })}
            </div>

            {matches.length > MAX_RESULTS && (
              <Link
                href={allResults}
                onClick={done}
                className="mt-1 flex h-11 items-center rounded-control px-3 text-sm font-medium text-brand-text hover:bg-accent"
              >
                See all {matches.length} tools
              </Link>
            )}

            {nothing && (
              <div className="px-3 py-5">
                <p className="text-h4 font-semibold">No tool matches “{text}”</p>
                <p className="mt-1 max-w-110 text-sm text-muted-foreground">
                  Check the spelling, or try one of these words.
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {QUICK_WORDS.map((word) => (
                    <Button key={word} type="button" variant="outline" size="sm" onClick={() => changeQuery(word)}>
                      {word}
                    </Button>
                  ))}
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/tools/" onClick={done}>
                      Browse all {toolCount} tools
                    </Link>
                  </Button>
                </div>
              </div>
            )}
          </div>

          <p aria-hidden className="flex shrink-0 items-center gap-4 border-t px-6 py-3 text-sm text-tertiary max-md:hidden [@media(height<50rem)]:hidden">
            <span className="flex items-center gap-1.5">
              <KeyCap>↑</KeyCap>
              <KeyCap>↓</KeyCap> Move
            </span>
            <span className="flex items-center gap-1.5">
              <KeyCap>Enter</KeyCap> Open
            </span>
            <span className="flex items-center gap-1.5">
              <KeyCap>Esc</KeyCap> Close
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

/** The field sits low on the first screen, so the panel takes the height that is left under it. */
function fitBelow(panel: HTMLDivElement | null) {
  if (!panel) return;
  const fit = () => panel.style.setProperty("--room", `${window.innerHeight - panel.getBoundingClientRect().top - 16}px`);
  fit();
  window.addEventListener("resize", fit);
  return () => window.removeEventListener("resize", fit);
}

function ToolOption({
  id,
  tool,
  active,
  onHover,
  onOpen,
}: {
  id: string;
  tool: Tool;
  active: boolean;
  onHover: () => void;
  onOpen: () => void;
}) {
  return (
    <ToolLink
      id={id}
      tool={tool}
      prefetch={false}
      role="option"
      aria-selected={active}
      tabIndex={-1}
      onMouseMove={active ? undefined : onHover}
      onClick={(event) => {
        // A new tab should leave the search as it is.
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey) onOpen();
      }}
      className={cn("flex min-h-16 items-center gap-4 rounded-control px-3 py-2 md:min-h-14", active && "bg-accent")}
    >
      <IconTile name={tool.icon} tone={tool.output.family} size="sm" quiet={tool.status !== "live"} />
      <span className="flex min-w-0 flex-1 flex-col items-start gap-1 md:gap-0">
        <span className="leading-5 font-medium">{tool.name}</span>
        <span className="w-full truncate text-sm text-muted-foreground max-md:hidden">{tool.description}</span>
        <IOPair input={tool.input} output={tool.output} className="md:hidden" />
      </span>
      <IOPair input={tool.input} output={tool.output} className="max-md:hidden" />
      <span className="flex w-11 shrink-0 justify-end">
        <PlanBadge tool={tool} />
      </span>
      <CornerDownLeft aria-hidden className={cn("size-4.5 shrink-0 text-tertiary max-md:hidden", !active && "invisible")} strokeWidth={1.75} />
    </ToolLink>
  );
}

function KeyCap({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <kbd
      aria-hidden
      className={cn(
        "inline-flex h-6 min-w-6 shrink-0 items-center justify-center rounded-chip border bg-muted px-1.5 font-narrow text-xs leading-4 font-semibold text-muted-foreground",
        className,
      )}
    >
      {children}
    </kbd>
  );
}
