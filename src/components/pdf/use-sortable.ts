"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Brings the cards of a grid into another order by dragging: with the mouse right away,
 * with a finger after a short press, so the page can still be scrolled. The cards carry
 * `data-card`. Everything that moves is changed in the page directly, so a grid with a
 * thousand pages stays quick.
 */
export function useSortable(onMove: (from: number, to: number) => void) {
  const list = useRef<HTMLUListElement>(null);
  const line = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const move = useRef(onMove);
  const cancel = useRef<() => void>(undefined);

  useEffect(() => {
    move.current = onMove;
  });
  useEffect(() => () => cancel.current?.(), []);

  function onPointerDown(event: React.PointerEvent<HTMLUListElement>) {
    const grid = list.current;
    const target = event.target as HTMLElement;
    const card = target.closest<HTMLElement>("[data-card]");
    if (!grid || !card || event.button || !target.closest("[data-grip]")) return;
    const cards = [...grid.querySelectorAll<HTMLElement>("[data-card]")];
    const from = cards.indexOf(card);
    const touch = event.pointerType !== "mouse";
    const start = { x: event.clientX, y: event.clientY, scroll: window.scrollY };
    const now = { x: start.x, y: start.y };
    let active = false;
    let to = from;
    let places: { left: number; right: number; top: number; bottom: number }[] = [];
    let frame = 0;

    const begin = () => {
      active = true;
      start.scroll = window.scrollY;
      const edge = grid.getBoundingClientRect();
      places = cards.map((it) => {
        const { left, right, top, bottom } = it.getBoundingClientRect();
        return { left: left - edge.left, right: right - edge.left, top: top - edge.top, bottom: bottom - edge.top };
      });
      card.dataset.lifted = "";
      setDragging(true);
      if (touch) navigator.vibrate?.(10);
      frame = requestAnimationFrame(step);
    };

    const step = () => {
      // Near the edge of the screen, the page moves along.
      const zone = 90;
      const pull = now.y < zone + 60 ? now.y - zone - 60 : now.y > window.innerHeight - zone ? now.y - window.innerHeight + zone : 0;
      if (pull) window.scrollBy({ top: Math.max(-18, Math.min(18, pull / 4)), behavior: "instant" });
      card.style.translate = `${now.x - start.x}px ${now.y - start.y + window.scrollY - start.scroll}px`;

      const edge = grid.getBoundingClientRect();
      const [x, y] = [now.x - edge.left, now.y - edge.top];
      const distance = ({ top, bottom }: (typeof places)[number]) => Math.max(top - y, y - bottom, 0);
      const nearest = Math.min(...places.map(distance));
      const row = places.flatMap((place, index) => (distance(place) === nearest ? [index] : []));
      const inFront = row.find((index) => x < (places[index].left + places[index].right) / 2);
      to = inFront ?? row.at(-1)! + 1;
      if (line.current) {
        const beside = places[inFront ?? row.at(-1)!];
        // In the middle of the gap. Half the gap is 8 pixels.
        line.current.style.cssText = `left:${(inFront === undefined ? beside.right : beside.left) + (inFront === undefined ? 8 : -8) - 1.5}px;top:${beside.top}px;height:${beside.right - beside.left}px;opacity:${to === from || to === from + 1 ? 0 : 1}`;
      }
      frame = requestAnimationFrame(step);
    };

    const end = (keep: boolean) => {
      window.clearTimeout(timer);
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onCancel);
      window.removeEventListener("keydown", onKey, true);
      grid.removeEventListener("touchmove", hold);
      grid.removeEventListener("contextmenu", hold);
      cancel.current = undefined;
      if (!active) return;
      card.style.translate = "";
      delete card.dataset.lifted;
      setDragging(false);
      // Letting go is not a click on the card.
      const swallow = (click: MouseEvent) => {
        click.stopPropagation();
        click.preventDefault();
      };
      window.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => window.removeEventListener("click", swallow, true), 0);
      if (keep && to !== from && to !== from + 1) move.current(from, to);
    };

    const onPointerMove = (next: PointerEvent) => {
      if (next.pointerId !== event.pointerId) return;
      now.x = next.clientX;
      now.y = next.clientY;
      if (active) return;
      const far = Math.hypot(now.x - start.x, now.y - start.y);
      if (touch ? far > 10 : far > 5) {
        if (touch) end(false);
        else begin();
      }
    };
    const onUp = () => end(true);
    const onCancel = () => end(false);
    const onKey = (key: KeyboardEvent) => {
      if (active && key.key === "Escape") {
        key.preventDefault();
        end(false);
      }
    };
    /** While a card is held, the page does not scroll, and no menu opens. */
    const hold = (it: Event) => {
      if (active || it.type === "contextmenu") it.preventDefault();
    };

    const timer = touch ? window.setTimeout(begin, 260) : 0;
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onCancel);
    window.addEventListener("keydown", onKey, true);
    if (touch) {
      grid.addEventListener("touchmove", hold, { passive: false });
      grid.addEventListener("contextmenu", hold);
    }
    cancel.current = onCancel;
  }

  return { list, line, dragging, onPointerDown };
}
