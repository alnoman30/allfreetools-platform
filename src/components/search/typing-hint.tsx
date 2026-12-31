"use client";

import { useEffect, useRef } from "react";

import { useMediaQuery } from "@/hooks/use-media-query";
import { cn } from "@/lib/utils";

/** What people can ask for. Each of these finds a tool that works today. */
const examples = ["Resize a photo", "Turn kg into lbs", "Make a QR code", "Work out a tip", "Remove a background", "How old am I", "Flip a coin"];

const TYPE = 65;
const ERASE = 28;
const READ = 1700;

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
    let word = 0;
    let length = examples[0].length;
    let erasing = true;
    let timer: ReturnType<typeof setTimeout>;
    // Written past React, because it changes many times a second.
    const step = () => {
      if (erasing && length === 0) {
        erasing = false;
        word = (word + 1) % examples.length;
      }
      length += erasing ? -1 : 1;
      element.textContent = examples[word].slice(0, Math.max(0, length));
      const done = !erasing && length === examples[word].length;
      if (done) erasing = true;
      timer = setTimeout(step, done ? READ : erasing ? ERASE : TYPE);
    };
    timer = setTimeout(step, READ);
    return () => {
      clearTimeout(timer);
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
