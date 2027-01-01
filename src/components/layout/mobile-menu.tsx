"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, ChevronDown, Menu, Search, X } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { LanguagePicker } from "@/components/layout/language-picker";
import { MenuTool } from "@/components/layout/menu-tool";
import { useSearch } from "@/components/search/search-provider";
import { IconTile } from "@/components/tools/icon-tile";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { companyNav, site } from "@/config/site";
import { menuCategories, menuPicks, seeAllLabel } from "@/lib/menu";
import { categoryHref, categoryIcon, toneOf, toolCount, toolId } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** Full-height menu for phones and tablets. A tap on a category opens its tools. */
export function MobileMenu() {
  const { openSearch } = useSearch();
  const [open, setOpen] = useState(false);
  const [group, setGroup] = useState<string | null>(null);
  const close = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className="-mr-2 text-foreground md:-mr-2.5 lg:hidden">
          <Menu strokeWidth={1.75} />
        </Button>
      </DialogTrigger>
      <DialogContent aria-describedby={undefined} className="inset-0 flex w-full max-w-none translate-x-0 translate-y-0 flex-col rounded-none p-0 shadow-none lg:hidden">
        <DialogTitle className="sr-only">Menu</DialogTitle>
        <div className="shell flex h-(--header) shrink-0 items-center justify-between border-b">
          <Link href="/" onClick={close} aria-label={`${site.name}, home`}>
            <Logo />
          </Link>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close menu" className="-mr-2 text-foreground md:-mr-2.5">
              <X strokeWidth={1.75} />
            </Button>
          </DialogClose>
        </div>

        <nav aria-label="Main" className="flex-1 overflow-y-auto overscroll-contain">
          <div className="shell pt-4 pb-6">
            <button
              type="button"
              onClick={() => {
                close();
                openSearch();
              }}
              className="mb-3 flex h-12 w-full items-center gap-3 rounded-control border border-input px-4 text-left text-tertiary"
            >
              <Search aria-hidden className="size-5 text-foreground" strokeWidth={1.75} />
              Find a tool
            </button>
            <ul>
              {menuCategories.map((category) => {
                const shown = group === category.slug;
                return (
                  <li key={category.slug} style={toneOf(category.slug)} className="tone border-b">
                    <button
                      type="button"
                      aria-expanded={shown}
                      aria-controls={`menu-${category.slug}`}
                      onClick={() => setGroup(shown ? null : category.slug)}
                      className="flex min-h-14 w-full items-center gap-3.5 rounded-control py-2 text-left"
                    >
                      <IconTile src={categoryIcon(category.slug)} size="sm" />
                      <span className="flex-1 text-h4 font-semibold">{category.name}</span>
                      <span className="text-sm text-tertiary">{category.count}</span>
                      <ChevronDown aria-hidden className={cn("size-5 text-tertiary transition-[rotate] duration-200", shown && "rotate-180")} strokeWidth={1.75} />
                    </button>
                    {shown && (
                      <div id={`menu-${category.slug}`} className="-mx-2 pb-4">
                        {!menuPicks(category.slug, 1).length && <p className="px-2 py-1.5 text-muted-foreground">The first tools of this group are still being built.</p>}
                        <ul className="grid md:grid-cols-2">
                          {menuPicks(category.slug, 8).map((tool) => (
                            <li key={toolId(tool)}>
                              <MenuTool tool={tool} onClick={close} size="sm" className="min-h-12 gap-3.5 text-base leading-5" />
                            </li>
                          ))}
                        </ul>
                        <Link href={categoryHref(category.slug)} onClick={close} className="mt-1 ml-2 inline-flex min-h-11 items-center gap-2 font-semibold text-brand-text">
                          {seeAllLabel(category.slug)}
                          <ArrowRight aria-hidden className="size-4.5" />
                        </Link>
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
            <div className="mt-5 flex flex-wrap gap-x-6 font-medium">
              {companyNav.map((item) => (
                <Link key={item.href} href={item.href} onClick={close} className="flex min-h-11 items-center hover:text-brand-text">
                  {item.label}
                </Link>
              ))}
            </div>
            <LanguagePicker className="mt-1 -ml-3" />
          </div>
        </nav>

        <div className="shrink-0 border-t">
          <div className="shell grid grid-cols-2 gap-3 py-4">
            <Button asChild variant="outline" className="h-12">
              <Link href="/sign-in/" onClick={close}>
                Sign in
              </Link>
            </Button>
            <Button asChild variant="amber" className="h-12 px-3">
              <Link href="/tools/" onClick={close}>
                All {toolCount} tools
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
