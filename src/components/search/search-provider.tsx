"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { SearchDialog } from "@/components/search/search-dialog";

/** The hero search field. The shortcut goes there when it is on screen. */
export const HERO_SEARCH_ID = "hero-search";

const SearchContext = createContext<{ openSearch: () => void }>({ openSearch: () => {} });

export function useSearch() {
  return useContext(SearchContext);
}

function isTyping(target: EventTarget | null) {
  return target instanceof HTMLElement && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName));
}

function visibleHeroSearch() {
  const field = document.getElementById(HERO_SEARCH_ID);
  if (!field || field.offsetParent === null) return null;
  const { top, bottom } = field.getBoundingClientRect();
  return top >= 0 && bottom <= window.innerHeight ? field : null;
}

/** Ctrl K, Cmd K or "/" opens search from any page. */
export function SearchProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const isShortcut = (event.ctrlKey || event.metaKey) && !event.altKey && event.key.toLowerCase() === "k";
      const isSlash = event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey && !isTyping(event.target);
      if (!isShortcut && !isSlash) return;
      // Leave the keys alone while another dialog is open.
      if (document.querySelector("[role=dialog], [role=alertdialog]")) {
        if (isShortcut) event.preventDefault();
        return;
      }
      event.preventDefault();
      const heroField = visibleHeroSearch();
      if (heroField) heroField.focus();
      else setOpen(true);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const value = useMemo(() => ({ openSearch: () => setOpen(true) }), []);

  return (
    <SearchContext value={value}>
      {children}
      <SearchDialog open={open} onOpenChange={setOpen} />
    </SearchContext>
  );
}
