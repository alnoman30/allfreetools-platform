import { useEffect, useEffectEvent, type RefObject } from "react";

import type { Direction } from "@/lib/games/grid-2048";
import { useSaved } from "@/lib/use-saved";

export const ARROWS: Record<string, Direction> = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right" };

/**
 * The keys of a game, while its board can be seen. `handle` says whether it used the key.
 * Someone who clicked a setting and then presses an arrow wants to play, so the key goes to
 * the game. Someone who got there with the Tab key keeps the usual keys of that setting.
 */
export function useGameKeys(board: RefObject<HTMLElement | null>, handle: (key: string, event: KeyboardEvent) => boolean | void) {
  const onKey = useEffectEvent((event: KeyboardEvent, byPointer: boolean) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.defaultPrevented) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("input, textarea, select, [contenteditable], [role=dialog]")) return;
    const own = board.current?.contains(target);
    if (!byPointer && !own && target?.closest("button, a, summary, [role=radio], [role=switch], [role=slider]")) return;
    // Inside the board, Enter and the space bar press the square or button that has the focus.
    if (!byPointer && own && target?.closest("button") && (event.key === " " || event.key === "Enter")) return;
    const box = board.current?.getBoundingClientRect();
    if (!box || box.bottom < 140 || box.top > window.innerHeight - 140 || document.querySelector("[role=dialog]")) return;
    if (handle(event.key.length === 1 ? event.key.toLowerCase() : event.key, event) === false) return;
    event.preventDefault();
    event.stopPropagation();
  });
  useEffect(() => {
    let byPointer = true;
    const pointer = () => (byPointer = true);
    const key = (event: KeyboardEvent) => {
      if (event.key === "Tab") byPointer = false;
      else onKey(event, byPointer);
    };
    document.addEventListener("pointerdown", pointer, true);
    document.addEventListener("keydown", key, true);
    return () => {
      document.removeEventListener("pointerdown", pointer, true);
      document.removeEventListener("keydown", key, true);
    };
  }, []);
}

/**
 * Swipes on the board. With `steering`, a finger that stays down can turn again and again.
 * The board needs `touch-none`, or the page would scroll instead.
 */
export function useSwipe(board: RefObject<HTMLElement | null>, onSwipe: (direction: Direction) => void, steering = false) {
  const swipe = useEffectEvent(onSwipe);
  useEffect(() => {
    const element = board.current;
    if (!element) return;
    let from: { x: number; y: number; id: number } | undefined;
    const down = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button === 0) from = { x: event.clientX, y: event.clientY, id: event.pointerId };
    };
    const move = (event: PointerEvent) => {
      if (!from || event.pointerId !== from.id) return;
      const x = event.clientX - from.x;
      const y = event.clientY - from.y;
      if (Math.max(Math.abs(x), Math.abs(y)) < 22) return;
      swipe(Math.abs(x) > Math.abs(y) ? (x > 0 ? "right" : "left") : y > 0 ? "down" : "up");
      from = steering ? { ...from, x: event.clientX, y: event.clientY } : undefined;
    };
    const up = () => (from = undefined);
    element.addEventListener("pointerdown", down);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      element.removeEventListener("pointerdown", down);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [board, steering]);
}

/** Best scores by name, kept in this browser. */
export function useBests(key: string): [bests: Readonly<Record<string, number>>, keep: (name: string, score: number) => void] {
  const [saved, save] = useSaved(key);
  const bests = readBests(saved);
  return [bests, (name, score) => score > (bests[name] ?? 0) && save(JSON.stringify({ ...bests, [name]: score }))];
}

function readBests(text: string | null): Record<string, number> {
  try {
    const kept: unknown = JSON.parse(text ?? "{}");
    return Object.fromEntries(Object.entries(kept ?? {}).filter((entry): entry is [string, number] => typeof entry[1] === "number" && Number.isFinite(entry[1]) && entry[1] > 0));
  } catch {
    return {};
  }
}
