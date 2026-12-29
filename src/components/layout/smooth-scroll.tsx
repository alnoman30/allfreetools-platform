"use client";

import Lenis from "lenis";
import { usePathname } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";

import { useMediaQuery } from "@/hooks/use-media-query";

/**
 * Lenis smooth scrolling for the whole page. Touch screens keep their own
 * scrolling, and people who prefer reduced motion get the browser's own.
 */
export function SmoothScroll() {
  const lenis = useRef<Lenis | null>(null);
  const pathname = usePathname();
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    if (reducedMotion) return;
    const instance = new Lenis({
      autoRaf: true,
      // A long text box scrolls itself before the page moves.
      allowNestedScroll: true,
      // Radix locks the body while a dialog is open, so the page behind stays still.
      virtualScroll: () => !document.body.hasAttribute("data-scroll-locked"),
    });
    lenis.current = instance;

    // Links to a place on this page, such as #categories, glide there. This runs
    // before the Next.js link, which would jump and leave two scrolls fighting.
    function onClick(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>("a[href*='#']") : null;
      if (!link || link.origin !== location.origin || link.pathname !== location.pathname) return;
      const target = document.getElementById(link.hash.slice(1));
      if (!target) return;
      event.preventDefault();
      if (link.hash !== location.hash) window.history.pushState(null, "", link.hash);
      // Keyboard and screen reader users continue from the new place.
      target.focus({ preventScroll: true });
      // Start from where the page really is, even in the middle of another scroll.
      instance.reset();
      instance.scrollTo(target);
    }
    document.addEventListener("click", onClick, { capture: true });

    return () => {
      document.removeEventListener("click", onClick, { capture: true });
      instance.destroy();
      lenis.current = null;
    };
  }, [reducedMotion]);

  // A new page starts where the router puts it, not where the last scroll was heading.
  useLayoutEffect(() => lenis.current?.reset(), [pathname]);

  return null;
}
