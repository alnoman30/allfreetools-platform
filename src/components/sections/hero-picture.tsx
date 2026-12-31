"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/** The search field next to the picture types the words for what the picture shows, see typing-hint.tsx. */
export const HERO_PICTURE = "hero-picture";

/**
 * The moving picture of the hero. The drawing and its animation are in the SVG file. It is an
 * <object> and not an <img>, so that the search field can read the time from it and so that it
 * can rest while the hero is out of sight. It is only there to look at.
 */
export function HeroPicture({ className }: { className?: string }) {
  const picture = useRef<HTMLObjectElement>(null);

  useEffect(() => {
    const element = picture.current;
    const hero = element?.closest("section");
    if (!element || !hero) return;
    let visible = true;
    const update = () => element.contentDocument?.documentElement.toggleAttribute("data-paused", !visible);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(hero);
    element.addEventListener("load", update);
    return () => {
      observer.disconnect();
      element.removeEventListener("load", update);
    };
  }, []);

  return (
    <object
      ref={picture}
      id={HERO_PICTURE}
      type="image/svg+xml"
      data="/assets/home/hero.svg"
      aria-hidden
      tabIndex={-1}
      className={cn("pointer-events-none block aspect-[734/700] h-auto w-full select-none", className)}
    />
  );
}
