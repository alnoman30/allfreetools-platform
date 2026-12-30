import { useSyncExternalStore, type RefObject } from "react";

function subscribe(listener: () => void) {
  document.addEventListener("fullscreenchange", listener);
  return () => document.removeEventListener("fullscreenchange", listener);
}
const never = () => () => undefined;

/** Shows one element on the whole screen. `able` is false on phones whose browser has no such thing. */
export function useFullscreen(ref: RefObject<HTMLElement | null>) {
  const on = useSyncExternalStore(subscribe, () => document.fullscreenElement !== null, () => false);
  const able = useSyncExternalStore(never, () => document.fullscreenEnabled === true, () => false);
  const toggle = () => {
    const change = document.fullscreenElement ? document.exitFullscreen() : ref.current?.requestFullscreen();
    change?.catch(() => undefined);
  };
  return { on, able, toggle };
}
