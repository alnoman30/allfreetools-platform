"use client";

import { useId, useMemo, useRef, useState } from "react";
import { FileUp, Search, X } from "lucide-react";

import { ToolRow } from "@/components/tools/tool-row";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { NativeSelect } from "@/components/ui/native-select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useMediaQuery } from "@/hooks/use-media-query";
import { countOptions, emptyFilters, filterTools, firstLetter, hasFilters, LETTERS, serializeFilters, type ExplorerFilters } from "@/lib/explorer";
import { fileExtension } from "@/lib/search";
import { filledCategories, plural, toolCount, toolId } from "@/lib/tools";
import { cn } from "@/lib/utils";

const plans = [
  { value: "all", label: "All plans" },
  { value: "free", label: "Free" },
  { value: "pro", label: "Pro" },
] as const;

interface ToolExplorerProps {
  filters: ExplorerFilters;
  onFiltersChange: (filters: ExplorerFilters) => void;
  /** The list has the page title on /tools/ and a section title on the homepage. */
  heading: "h1" | "h2";
}

export function ToolExplorer({ filters, onFiltersChange, heading: Heading }: ToolExplorerProps) {
  const id = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);
  const [fileName, setFileName] = useState<string | null>(null);

  const results = useMemo(() => filterTools(filters), [filters]);
  const counts = useMemo(() => countOptions(filters), [filters]);

  // A few rows at a time: 8 on phones, 12 elsewhere. New filters start from the top.
  const isPhone = useMediaQuery("(width < 48rem)");
  const step = isPhone ? 8 : 12;
  const filterKey = serializeFilters(filters);
  const [paging, setPaging] = useState({ key: filterKey, pages: 1 });
  const pages = paging.key === filterKey ? paging.pages : 1;
  const shown = Math.min(results.length, pages * step);

  const set = (change: Partial<ExplorerFilters>) => onFiltersChange({ ...filters, ...change });
  const filtered = hasFilters(filters);
  const sortedByName = !filters.query.trim();

  function clear() {
    onFiltersChange(emptyFilters);
    setFileName(null);
    searchInput.current?.focus();
  }

  return (
    <>
      <div className="mb-6 flex items-end justify-between gap-4 lg:mb-12">
        <Heading id={`${id}-title`} className="section-title">
          All tools
        </Heading>
        <p role="status" className="shrink-0 pb-0.5 text-lead text-muted-foreground">
          {plural(results.length, "tool")}
        </p>
      </div>

      <div className="flex gap-8 xl:gap-12 2xl:gap-16">
        <div className="w-52 shrink-0 space-y-8 max-lg:hidden xl:w-58 2xl:w-64">
          <fieldset>
            <legend id={`${id}-plan`} className="pb-1 text-sm leading-4.5 font-medium">
              Plan
            </legend>
            <RadioGroup aria-labelledby={`${id}-plan`} value={filters.plan} onValueChange={(plan) => set({ plan: plan as ExplorerFilters["plan"] })}>
              {plans.map((plan) => (
                <FilterOption key={plan.value} label={plan.label} count={counts.plan[plan.value]}>
                  <RadioGroupItem value={plan.value} />
                </FilterOption>
              ))}
            </RadioGroup>
          </fieldset>
          <fieldset>
            <legend className="pb-1 text-sm leading-4.5 font-medium">Category</legend>
            <div className="grid gap-1">
              {filledCategories.map((category) => {
                const checked = filters.categories.includes(category.slug);
                return (
                  <FilterOption key={category.slug} label={category.name} count={counts.category.get(category.slug) ?? 0}>
                    <Checkbox
                      checked={checked}
                      onCheckedChange={() =>
                        set({
                          categories: checked
                            ? filters.categories.filter((slug) => slug !== category.slug)
                            : [...filters.categories, category.slug],
                        })
                      }
                    />
                  </FilterOption>
                );
              })}
            </div>
          </fieldset>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex h-14 items-center gap-3 rounded-panel border border-input bg-background pr-1.5 pl-4 transition-colors duration-120 focus-within:border-brand-line has-[input[type=search]:focus-visible]:outline-2 has-[input[type=search]:focus-visible]:outline-ring">
            <Search aria-hidden className="size-5 shrink-0 text-brand-text" strokeWidth={1.75} />
            <input
              ref={searchInput}
              type="search"
              aria-label={`Search ${toolCount} tools by name, format or task`}
              placeholder={isPhone ? `Search ${toolCount} tools` : `Search ${toolCount} tools by name, format or task`}
              value={filters.query}
              onChange={(event) => set({ query: event.target.value })}
              autoComplete="off"
              spellCheck={false}
              className="h-full min-w-0 flex-1 bg-transparent placeholder:text-tertiary placeholder:opacity-100 focus-visible:outline-none"
            />
            {filters.query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  set({ query: "" });
                  searchInput.current?.focus();
                }}
                className="grid size-9 shrink-0 place-items-center rounded-control text-tertiary hover:bg-accent hover:text-foreground"
              >
                <X className="size-5" strokeWidth={1.75} />
              </button>
            )}
            <input
              ref={fileInput}
              type="file"
              tabIndex={-1}
              aria-hidden
              className="hidden"
              onChange={(event) => {
                // Only the name is read. The file is not opened or sent.
                const name = event.target.files?.[0]?.name;
                event.target.value = "";
                if (!name) return;
                setFileName(name);
                onFiltersChange({ ...emptyFilters, type: fileExtension(name) });
              }}
            />
            <button
              type="button"
              aria-label="Find tools by file"
              title="Find tools by file"
              onClick={() => fileInput.current?.click()}
              className="grid size-11 shrink-0 place-items-center rounded-control bg-accent text-brand-text transition-colors duration-120 hover:bg-brand-soft"
            >
              <FileUp className="size-5.5" strokeWidth={1.75} />
            </button>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:hidden">
            <NativeSelect
              aria-label="Category"
              className="max-md:col-span-2"
              value={filters.categories.length > 1 ? "several" : (filters.categories[0] ?? "")}
              onChange={(event) => set({ categories: event.target.value ? [event.target.value] : [] })}
            >
              <option value="">All categories</option>
              {filters.categories.length > 1 && (
                <option value="several" disabled>
                  {filters.categories.length} categories
                </option>
              )}
              {filledCategories.map((category) => (
                <option key={category.slug} value={category.slug}>
                  {category.name} ({counts.category.get(category.slug)})
                </option>
              ))}
            </NativeSelect>
            <NativeSelect aria-label="Plan" value={filters.plan} onChange={(event) => set({ plan: event.target.value as ExplorerFilters["plan"] })}>
              {plans.map((plan) => (
                <option key={plan.value} value={plan.value}>
                  {plan.value === "all" ? plan.label : `${plan.label} (${counts.plan[plan.value]})`}
                </option>
              ))}
            </NativeSelect>
            <NativeSelect aria-label="First letter" value={filters.letter ?? ""} onChange={(event) => set({ letter: event.target.value || null })}>
              <option value="">Any letter</option>
              {LETTERS.map((letter) => (
                <option key={letter} value={letter} disabled={!counts.letters.has(letter)}>
                  {letter === "#" ? "0–9" : letter}
                </option>
              ))}
            </NativeSelect>
          </div>

          <div role="group" aria-label="First letter" className="mt-6 flex justify-between max-lg:hidden">
            <LetterKey pressed={filters.letter === null} onClick={() => set({ letter: null })} className="w-10">
              All
            </LetterKey>
            {LETTERS.map((letter) => (
              <LetterKey
                key={letter}
                aria-label={letter === "#" ? "Numbers" : undefined}
                pressed={filters.letter === letter}
                disabled={!counts.letters.has(letter) && filters.letter !== letter}
                onClick={() => set({ letter: filters.letter === letter ? null : letter })}
              >
                {letter}
              </LetterKey>
            ))}
          </div>

          {filtered && (
            <div className="mt-4 flex min-h-12 flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-control bg-accent py-1.5 pr-1.5 pl-4 text-sm">
              <p className="min-w-0">{describe(filters, fileName, results.length)}</p>
              <Button variant="ghost" size="sm" onClick={clear}>
                {filters.type === null ? "Clear filters" : "Remove file"}
              </Button>
            </div>
          )}

          {results.length > 0 ? (
            <>
              <ul aria-labelledby={`${id}-title`} className="@container mt-4 border-t lg:mt-6">
                {results.slice(0, shown).map((tool, index) => {
                  const letter = firstLetter(tool);
                  const first = index === 0 || firstLetter(results[index - 1]) !== letter;
                  return (
                    <li
                      key={toolId(tool)}
                      // The server sends 12 rows. Phones hide the last four until the script takes over.
                      className={cn("flex", index >= 8 && pages === 1 && !isPhone && "max-md:hidden")}
                    >
                      {sortedByName && (
                        <span aria-hidden className="w-6 shrink-0 pt-4 text-h4 font-semibold text-brand-text md:w-10 md:pt-4.5">
                          {first && letter}
                        </span>
                      )}
                      <ToolRow tool={tool} className="min-w-0 flex-1" />
                    </li>
                  );
                })}
              </ul>
              <div className="mt-6 flex flex-col items-center pt-4">
                <p aria-live="polite" className="text-sm text-muted-foreground">
                  Showing {shown} of {plural(results.length, "tool")}
                </p>
                <div aria-hidden className="mt-4 h-1 w-50 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${(shown / results.length) * 100}%` }} />
                </div>
                {shown < results.length && (
                  <Button variant="outline" className="mt-4" onClick={() => setPaging({ key: filterKey, pages: pages + 1 })}>
                    Show {Math.min(step, results.length - shown)} more
                  </Button>
                )}
              </div>
            </>
          ) : (
            <div className="mt-6 rounded-panel bg-subtle px-6 py-12 text-center">
              <p className="text-h3 font-semibold">
                {filters.query.trim() ? `No tool matches “${filters.query.trim()}”` : "No tool matches these filters"}
              </p>
              <p className="mx-auto mt-2 max-w-110 text-muted-foreground">
                Check the spelling, or search by file type instead, such as “jpg” or “pdf”.
              </p>
              <Button variant="outline" className="mt-6" onClick={clear}>
                Show all {toolCount} tools
              </Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function describe(filters: ExplorerFilters, fileName: string | null, count: number) {
  const works = count === 0 ? "No tool works yet" : count === 1 ? "1 tool works" : `${count} tools work`;
  if (filters.type !== null) {
    const subject = fileName && fileExtension(fileName) === filters.type ? `“${fileName}”` : filters.type ? `${filters.type.toUpperCase()} files` : "this file";
    return fileName ? `${works} with ${subject}. It has not been uploaded.` : `${works} with ${subject}.`;
  }
  return `${plural(count, "tool")} ${count === 1 ? "fits" : "fit"} your filters`;
}

function FilterOption({ label, count, children }: { label: string; count: number; children: React.ReactNode }) {
  return (
    <label className="flex min-h-9 cursor-pointer items-center gap-3 rounded-control px-2 py-1.5 text-sm transition-colors duration-120 hover:bg-accent">
      {children}
      <span className="flex-1 leading-5">{label}</span>
      <span className="text-tertiary">{count}</span>
    </label>
  );
}

function LetterKey({ pressed, className, ...props }: React.ComponentProps<"button"> & { pressed: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      className={cn(
        "h-9 w-6 rounded-control text-sm font-medium transition-colors duration-120 disabled:text-input xl:w-7 2xl:w-8",
        pressed ? "bg-primary text-primary-foreground" : "enabled:hover:bg-accent enabled:hover:text-brand-text",
        className,
      )}
      {...props}
    />
  );
}
