"use client";

import { useEffect, useRef } from "react";

import { HERO_PICTURE } from "@/components/sections/hero-picture";
import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

/**
 * What people can ask for. Each of these finds a tool that works today. On the homepage the
 * picture next to the field does the same thing at the same time, in the same order.
 */
const examples = ["Resize a photo", "Turn kg into lbs", "Add up my work hours", "See my savings grow", "Play tic tac toe"];

/** All in milliseconds. One round is as long as one step of the picture. */
const ROUND = 4000;
const START = 150;
const TYPE = 50;
const ERASE = 320;

/** The words that stand in the field at a moment. */
function textAt(time: number) {
  const word = examples[Math.floor(time / ROUND) % examples.length];
  const now = time % ROUND;
  const typed = Math.floor((now - START) / TYPE);
  const left = Math.ceil(((ROUND - now) / ERASE) * word.length);
  return word.slice(0, Math.max(0, Math.min(typed, left, word.length)));
}

/**
 * Stands where the placeholder of a search field would be, and types one example after the
 * other. Only a decoration: the field has a label of its own. It stands still for people
 * who prefer less motion.
 */
export function TypingHint({ className }: { className?: string }) {
  const text = useRef<HTMLSpanElement>(null);
  const still = useMediaQuery("(prefers-reduced-motion: reduce)");

  useEffect(() => {
    const element = text.current;
    if (!element || still) return;
    const began = performance.now();
    const picture = document.getElementById(HERO_PICTURE) as HTMLObjectElement | null;
    let clock: Animation | undefined;
    // Written past React, because it changes many times a second.
    const timer = setInterval(() => {
      clock ??= picture?.contentDocument?.getAnimations()[0];
      const next = textAt(Math.max(0, Number(clock?.currentTime) || performance.now() - began));
      if (element.textContent !== next) element.textContent = next;
    }, TYPE / 2);
    return () => {
      clearInterval(timer);
      element.textContent = examples[0];
    };
  }, [still]);

  return (
    <span aria-hidden className={cn("pointer-events-none flex items-center overflow-hidden whitespace-nowrap text-tertiary", className)}>
      <span ref={text}>{examples[0]}</span>
      <span className="typing-caret ml-0.5 h-[1.15em] w-0.5 shrink-0 rounded-full bg-amber" />
    </span>
  );
}
