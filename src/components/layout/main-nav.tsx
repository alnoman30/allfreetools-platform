"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";

import { MenuTool } from "@/components/layout/menu-tool";
import { IconTile } from "@/components/tools/icon-tile";
import { Button } from "@/components/ui/button";
import { quickLinks } from "@/data/menu";
import { menuGroups, menuTools } from "@/lib/menu";
import { categoriesWithCount, categoryHref, categoryIcon, getCategory, plural, toneOf, toolCount, toolId } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** The panel with every tool, or the category whose tools are shown. */
type Panel = "all" | (string & {});

/** A mouse that only passes by should not open anything. */
const OPEN_AFTER = 90;
const CLOSE_AFTER = 220;

const tab = "h-10 rounded-control leading-5 font-medium whitespace-nowrap transition-colors duration-120";

/**
 * The main categories with their icons, and "All tools" with every tool. A mouse opens the
 * panels by pointing at them. A click on "All tools" keeps its panel open until the next one.
 */
export function MainNav() {
  const pathname = usePathname();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [kept, setKept] = useState(false);
  const [page, setPage] = useState(pathname);

  // A new page closes the menu, also when the browser went back.
  if (page !== pathname) {
    setPage(pathname);
    setPanel(null);
    setKept(false);
  }

  const close = () => {
    clearTimeout(timer.current);
    setPanel(null);
    setKept(false);
  };

  function point(event: React.PointerEvent, next: Panel | null) {
    if (event.pointerType !== "mouse") return;
    clearTimeout(timer.current);
    if (kept && next !== "all") return;
    // From one panel to the next there is nothing to wait for, except on the way across the bar.
    timer.current = setTimeout(() => setPanel(next), next ? OPEN_AFTER : CLOSE_AFTER);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!panel) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) close();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      const inside = root.current?.contains(document.activeElement);
      close();
      if (inside) button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("keydown", onKey);
    };
  }, [panel]);

  return (
    <div
      ref={root}
      className="contents max-lg:hidden"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) close();
      }}
    >
      <nav aria-label="Main" className="flex items-center gap-0.5 max-lg:hidden xl:mx-auto xl:gap-1">
        {quickLinks.map(({ category, label }) => {
          const href = categoryHref(category);
          const here = pathname.startsWith(href);
          return (
            <Link
              key={category}
              href={href}
              aria-current={here ? (pathname === href ? "page" : "true") : undefined}
              onPointerEnter={(event) => point(event, category)}
              onPointerLeave={(event) => point(event, null)}
              style={toneOf(category)}
              className={cn("tone flex items-center gap-2 px-2 hover:bg-brand-soft xl:px-2.5 hover:text-brand-text", tab, (here || panel === category) && "bg-brand-soft text-brand-text")}
            >
              <IconTile src={categoryIcon(category)} className="size-5.5 max-[80rem]:hidden" />
              {label}
            </Link>
          );
        })}
        <button
          ref={button}
          type="button"
          aria-expanded={panel === "all"}
          aria-controls="tools-menu"
          onPointerEnter={(event) => point(event, "all")}
          onPointerLeave={(event) => point(event, null)}
          onClick={() => {
            if (panel === "all" && kept) return close();
            clearTimeout(timer.current);
            setPanel("all");
            setKept(true);
          }}
          className={cn("flex items-center gap-1.5 pr-2 pl-2.5 hover:bg-muted", tab, panel === "all" && "bg-muted")}
        >
          All tools
          <ChevronDown aria-hidden className={cn("size-4.5 transition-[rotate] duration-200", panel === "all" && "rotate-180")} />
        </button>
      </nav>

      {panel && (
        <div
          id="tools-menu"
          data-lenis-prevent
          onPointerEnter={(event) => {
            if (event.pointerType === "mouse") clearTimeout(timer.current);
          }}
          onPointerLeave={(event) => {
            if (!kept) point(event, null);
          }}
          className="menu-panel absolute inset-x-0 top-full max-h-[calc(100dvh-var(--header)-1rem)] overflow-y-auto overscroll-contain border-b bg-background shadow-overlay max-lg:hidden"
        >
          {panel === "all" ? <AllTools onOpen={close} /> : <OneCategory slug={panel} onOpen={close} />}
        </div>
      )}
    </div>
  );
}

function AllTools({ onOpen }: { onOpen: () => void }) {
  const empty = categoriesWithCount.filter(({ count }) => !count);
  return (
    <>
      <div className="shell columns-5 gap-x-2 pt-4 pb-3 xl:columns-6 2xl:columns-7">
        {menuGroups.map((group) => (
          <div key={group.name} style={toneOf(group.category)} className="tone break-inside-avoid pb-3">
            <Link
              href={categoryHref(group.category)}
              prefetch={false}
              onClick={onOpen}
              className="flex h-8 items-center rounded-control px-2 text-[0.8125rem] font-semibold text-brand-text hover:underline"
            >
              {group.name}
            </Link>
            <ul>
              {group.tools.map((tool) => (
                <li key={toolId(tool)}>
                  <MenuTool tool={tool} onClick={onOpen} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="sticky bottom-0 border-t bg-subtle">
        <div className="shell flex min-h-13 items-center justify-between gap-6 py-2 text-sm">
          <p className="text-tertiary">
            Names in gray are still being built.
            <span className="max-2xl:hidden"> New groups on the way: {empty.map(({ name }) => name).join(", ")}.</span>
          </p>
          <Link href="/tools/" onClick={onOpen} className="flex min-h-9 shrink-0 items-center gap-2 rounded-chip font-semibold text-brand-text hover:underline">
            See all {toolCount} tools
            <ArrowRight aria-hidden className="size-4.5" />
          </Link>
        </div>
      </div>
    </>
  );
}

function OneCategory({ slug, onOpen }: { slug: string; onOpen: () => void }) {
  const category = getCategory(slug);
  const tools = menuTools(slug);
  if (!category) return null;
  return (
    <div style={toneOf(slug)} className="tone shell flex gap-10 py-6 xl:gap-14">
      <div className="flex w-60 shrink-0 flex-col items-start xl:w-72">
        <IconTile src={categoryIcon(slug)} />
        <p className="mt-3 text-h3 font-bold">{category.name}</p>
        <p className="mt-1 text-sm leading-5 text-pretty text-muted-foreground">{category.description}</p>
        <Button asChild size="sm" className="mt-4">
          <Link href={categoryHref(slug)} onClick={onOpen}>
            Open {plural(tools.length, "tool")}
            <ArrowRight />
          </Link>
        </Button>
      </div>
      <ul className="grid flex-1 auto-rows-min grid-cols-3 gap-x-3 gap-y-0.5 xl:grid-cols-4">
        {tools.map((tool) => (
          <li key={toolId(tool)}>
            <MenuTool tool={tool} size="sm" onClick={onOpen} className="min-h-12 gap-3 text-[0.9375rem]" />
          </li>
        ))}
      </ul>
    </div>
  );
}
