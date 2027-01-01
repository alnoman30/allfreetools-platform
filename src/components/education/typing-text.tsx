"use client";

import { memo, useEffect, useRef } from "react";

import { WORD, type Typed } from "@/lib/education/typing";
import { cn } from "@/lib/utils";

/** How many words are drawn in front of the cursor. Three lines never need more. */
const AHEAD = 70;

/**
 * The text with the cursor in it. Three lines can be seen, and the line that is typed stays
 * in the middle. The second cursor runs along at a fixed speed, so there is someone to race.
 */
export function TypingText({ text, state, active, pace }: { text: readonly string[]; state: Typed; /** The field has the focus, or waits for the first letter. */ active: boolean; pace?: { speed: number; name: string } }) {
  const inner = useRef<HTMLDivElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const ghost = useRef<HTMLSpanElement>(null);
  const at = state.done.length;
  const typed = state.now.length;
  const { begun } = state;
  const speed = pace?.speed;

  useEffect(() => {
    const box = inner.current;
    const mark = caret.current;
    if (!box || !mark) return;
    const place = () => {
      const word = box.querySelector<HTMLElement>("[data-now]");
      if (!word) return;
      const next = word.children[typed] as HTMLElement | undefined;
      const last = word.lastElementChild as HTMLElement | null;
      const x = next ? next.offsetLeft : last ? last.offsetLeft + last.offsetWidth : word.offsetLeft;
      const y = word.offsetTop;
      const line = parseFloat(getComputedStyle(box).lineHeight);
      mark.style.transform = `translate(${x}px, ${y}px)`;
      // The first line stays at the top until the second one is full.
      box.style.transform = `translateY(${-Math.max(0, Math.round(y / line) - 1) * line}px)`;
    };
    place();
    document.fonts.ready.then(place);
    const watch = new ResizeObserver(place);
    watch.observe(box);
    return () => watch.disconnect();
  }, [at, typed, text]);

  useEffect(() => {
    const box = inner.current;
    const mark = ghost.current;
    if (!box || !mark || !speed) return;
    let frame = 0;
    let index = 0;
    /** Letters in front of that word, with their spaces. */
    let before = 0;
    const run = () => {
      const letters = begun === undefined ? 0 : ((performance.now() - begun) / 60_000) * speed * WORD;
      while (index < text.length - 1 && before + text[index].length + 1 <= letters) before += text[index++].length + 1;
      const word = box.querySelector<HTMLElement>(`[data-word="${index}"]`);
      if (word) {
        const inside = Math.min(letters - before, text[index].length);
        const wide = word.offsetWidth / Math.max(1, word.children.length);
        mark.style.transform = `translate(${word.offsetLeft + inside * wide}px, ${word.offsetTop}px)`;
      }
      mark.style.opacity = word && begun !== undefined ? "1" : "0";
      if (begun !== undefined) frame = requestAnimationFrame(run);
    };
    run();
    return () => cancelAnimationFrame(frame);
  }, [begun, speed, text]);

  return (
    <div aria-hidden className="-mx-1 h-[calc(3*var(--line)+0.375rem)] overflow-hidden px-1 pt-1.5 md:h-[calc(3*var(--line)+0.625rem)] md:pt-2.5 [--line:2.625rem] md:[--line:3.625rem]">
      <div ref={inner} className="relative flex flex-wrap gap-x-[1ch] font-(family-name:--font-type) text-[1.3125rem] leading-(--line) tracking-[-0.01em] text-[#6f7582] transition-transform duration-200 ease-out md:text-[2rem]">
        {pace && (
          <span ref={ghost} className="pointer-events-none absolute top-0 left-0 h-(--line) opacity-0 transition-opacity duration-300">
            <span className="absolute top-1/2 -left-px h-[1.15em] w-[3px] -translate-y-1/2 rounded-full bg-[color-mix(in_oklab,var(--tone)_45%,white)]" />
            <span className="absolute bottom-[calc(50%+0.8rem)] left-0 -translate-x-1/2 md:bottom-[calc(50%+1.15rem)] rounded-full bg-[color-mix(in_oklab,var(--tone)_14%,white)] px-1.5 font-sans text-[0.6875rem] leading-4 font-semibold tracking-normal whitespace-nowrap text-brand-text">{pace.name}</span>
          </span>
        )}
        <span ref={caret} className={cn("pointer-events-none absolute top-0 left-0 z-10 h-(--line) transition-transform duration-90 ease-out", !active && "opacity-0")}>
          <span className={cn("absolute top-1/2 -left-0.5 h-[1.25em] w-[3px] -translate-y-1/2 rounded-full bg-[#f0a500]", begun === undefined && "caret-blink")} />
        </span>
        {text.slice(0, at + AHEAD).map((word, index) => (
          <Word key={index} index={index} goal={word} typed={index < at ? state.done[index] : index === at ? state.now : undefined} now={index === at} />
        ))}
      </div>
    </div>
  );
}

const Word = memo(function Word({ index, goal, typed, now }: { index: number; goal: string; typed?: string; now: boolean }) {
  const letters = [...goal];
  const extra = typed ? [...typed].slice(letters.length) : [];
  const missed = typed !== undefined && !now && typed !== goal;
  return (
    <span data-word={index} data-now={now || undefined} className={cn("whitespace-nowrap", missed && "underline decoration-[#c2261a]/60 decoration-2 underline-offset-[0.28em]")}>
      {letters.map((letter, place) => {
        const own = typed?.[place];
        return (
          <span key={place} className={own === undefined ? undefined : own === letter ? "text-foreground" : "text-[#c2261a]"}>
            {letter}
          </span>
        );
      })}
      {extra.map((letter, place) => (
        <span key={`extra-${place}`} className="text-[#c2261a]/60">
          {letter}
        </span>
      ))}
    </span>
  );
});
