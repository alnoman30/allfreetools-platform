"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";

import { MenuTool } from "@/components/layout/menu-tool";
import { IconTile } from "@/components/tools/icon-tile";
import { quickLinks } from "@/data/menu";
import type { Tool } from "@/data/types";
import { menuCategories, menuParts, menuPicks, seeAllLabel } from "@/lib/menu";
import { categoryHref, categoryIcon, getCategory, toneOf, toolCount, toolId } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** The panel with every category, or the category whose tools are shown. */
type Panel = "all" | (string & {});

/** A mouse that only passes by should not open anything. */
const OPEN_AFTER = 90;
const CLOSE_AFTER = 220;

const tab = "h-10 rounded-control leading-5 font-medium whitespace-nowrap transition-colors duration-120";

/**
 * The main categories with their icons, and "All tools" with every category. A mouse opens the
 * panels by pointing at them. A click on "All tools" keeps its panel open until the next one.
 * A panel shows a few tools and a link to the rest, so it stays small when there are more tools.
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
          {panel === "all" ? <AllCategories first={getCategory(pathname.split("/")[2] ?? "")?.slug} onOpen={close} /> : <OneCategory slug={panel} onOpen={close} />}
        </div>
      )}
    </div>
  );
}


/** On the way to the tools, a mouse can pass over other categories without choosing them. */
const CHOOSE_AFTER = 50;
const CHOOSE_AFTER_ON_THE_WAY = 260;

/** Every category on the left, and the first tools of the chosen one on the right. */
function AllCategories({ first, onOpen }: { first?: string; onOpen: () => void }) {
  const [slug, setSlug] = useState(first ?? menuCategories[0].slug);
  const list = useRef<HTMLUListElement>(null);
  const side = useRef<HTMLDivElement>(null);
  const next = useRef<{ slug: string; wait: number; timer: ReturnType<typeof setTimeout> }>(undefined);
  const touch = useRef(false);
  const category = getCategory(slug)!;

  const forget = () => {
    clearTimeout(next.current?.timer);
    next.current = undefined;
  };
  useEffect(() => () => clearTimeout(next.current?.timer), []);

  const links = () => [...(list.current?.querySelectorAll<HTMLAnchorElement>("a[data-category]") ?? [])];

  return (
    <div className="shell grid grid-cols-[29.5rem_minmax(0,1fr)] py-5">
      <ul
        ref={list}
        className="-ml-2.5 grid auto-rows-min grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] gap-x-1 border-r pr-5"
        onPointerLeave={forget}
        onKeyDown={(event) => {
          const all = links();
          const at = all.indexOf(event.target as HTMLAnchorElement);
          if (at < 0) return;
          if (event.key === "ArrowRight") side.current?.querySelector("a")?.focus();
          else if (event.key === "ArrowDown") all[Math.min(at + 1, all.length - 1)].focus();
          else if (event.key === "ArrowUp") all[Math.max(at - 1, 0)].focus();
          else return;
          event.preventDefault();
        }}
      >
        {menuCategories.map((own) => (
          <li key={own.slug} style={toneOf(own.slug)} className="tone">
            <Link
              href={categoryHref(own.slug)}
              prefetch={false}
              data-category={own.slug}
              onFocus={() => !touch.current && setSlug(own.slug)}
              onPointerDown={(event) => (touch.current = event.pointerType !== "mouse")}
              onPointerMove={(event) => {
                if (event.pointerType !== "mouse") return;
                const wait = event.movementX > Math.abs(event.movementY) ? CHOOSE_AFTER_ON_THE_WAY : CHOOSE_AFTER;
                // The mouse keeps moving while it is on a name: that should not start the wait again.
                if (next.current?.slug === own.slug && next.current.wait <= wait) return;
                forget();
                if (own.slug === slug) return;
                next.current = { slug: own.slug, wait, timer: setTimeout(() => (forget(), setSlug(own.slug)), wait) };
              }}
              onClick={(event) => {
                // With a finger there is no pointing: the first tap shows the tools, the second opens the page.
                if (touch.current && own.slug !== slug) {
                  event.preventDefault();
                  setSlug(own.slug);
                } else onOpen();
              }}
              className={cn(
                "flex h-10 items-center gap-3 rounded-control px-2.5 text-[0.9375rem] leading-5 font-medium whitespace-nowrap transition-colors duration-120",
                own.slug === slug && "bg-brand-soft text-brand-text",
              )}
            >
              <IconTile src={categoryIcon(own.slug)} className="size-5.5" />
              {own.name}
            </Link>
          </li>
        ))}
        <li>
          <Link href="/tools/" onClick={onOpen} className="group flex h-10 items-center gap-3 rounded-control px-2.5 text-[0.9375rem] leading-5 font-semibold whitespace-nowrap text-brand-text hover:underline">
            <span className="grid size-5.5 place-items-center">
              <ArrowRight aria-hidden className="size-4.5" />
            </span>
            All {toolCount} tools
          </Link>
        </li>
      </ul>
      <div
        ref={side}
        style={toneOf(slug)}
        className="tone pt-1 pl-8 xl:pl-10"
        onKeyDown={(event) => {
          if (event.key !== "ArrowLeft") return;
          event.preventDefault();
          links().find((link) => link.dataset.category === slug)?.focus();
        }}
      >
        <p className="text-h3 font-bold">{category.name}</p>
        <p className="mt-0.5 text-sm leading-5 text-muted-foreground">{category.description}</p>
        {/* Eight in two columns, nine in three. */}
        <Tools tools={menuPicks(slug, 9)} onOpen={onOpen} className="mt-3 grid-cols-2 2xl:grid-cols-3 max-2xl:[&>li:nth-child(9)]:hidden" />
        <SeeAll slug={slug} onOpen={onOpen} className="mt-3" />
      </div>
    </div>
  );
}

/** A category of the top bar: what it is for, and its first tools. */
function OneCategory({ slug, onOpen }: { slug: string; onOpen: () => void }) {
  const category = getCategory(slug);
  const parts = menuParts(slug, 4);
  if (!category) return null;
  return (
    <div style={toneOf(slug)} className="tone shell flex gap-10 py-6 xl:gap-14">
      <div className="w-60 shrink-0 xl:w-72">
        <p className="text-h3 font-bold">{category.name}</p>
        <p className="mt-0.5 text-sm leading-5 text-pretty text-muted-foreground">{category.description}</p>
        <SeeAll slug={slug} onOpen={onOpen} className="mt-3" />
      </div>
      {parts ? (
        <div className="grid flex-1 grid-cols-3 gap-x-3">
          {parts.map(({ name, tools }) => (
            <div key={name}>
              <p className="mb-1 text-sm leading-6 font-semibold text-tertiary">{name}</p>
              <Tools tools={tools} onOpen={onOpen} />
            </div>
          ))}
        </div>
      ) : (
        <Tools tools={menuPicks(slug, 8)} onOpen={onOpen} className="flex-1 grid-cols-3 xl:grid-cols-4" />
      )}
    </div>
  );
}

function Tools({ tools, onOpen, className }: { tools: readonly Tool[]; onOpen: () => void; className?: string }) {
  if (!tools.length) return <p className="mt-3 flex-1 text-muted-foreground">The first tools of this group are still being built.</p>;
  return (
    <ul className={cn("-mx-2 grid auto-rows-min gap-x-3", className)}>
      {tools.map((tool) => (
        <li key={toolId(tool)}>
          <MenuTool tool={tool} size="sm" onClick={onOpen} className="min-h-12 gap-3 text-[0.9375rem]" />
        </li>
      ))}
    </ul>
  );
}

function SeeAll({ slug, onOpen, className }: { slug: string; onOpen: () => void; className?: string }) {
  return (
    <Link href={categoryHref(slug)} prefetch={false} onClick={onOpen} className={cn("group flex min-h-9 w-max items-center gap-2 rounded-chip text-sm font-semibold text-brand-text hover:underline", className)}>
      {seeAllLabel(slug)}
      <ArrowRight aria-hidden className="size-4.5 transition-[translate] duration-200 ease-lift group-hover:translate-x-0.5" />
    </Link>
  );
}
