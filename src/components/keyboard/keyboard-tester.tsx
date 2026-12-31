"use client";

import { useEffect, useEffectEvent, useReducer, useRef, useState, useSyncExternalStore } from "react";
import { Keyboard } from "lucide-react";

import { Chip, GamePage } from "@/components/games/frame";
import { Segmented } from "@/components/image/fields";
import { Deck, type CapState, type Wave } from "@/components/keyboard/deck";
import { Checks, LastKey, SystemKeys, Together } from "@/components/keyboard/report";
import { getLayout, sizesOf, testable, type Size, type System } from "@/lib/keyboard/layouts";
import { nameOf } from "@/lib/keyboard/names";
import { keyDown, keyUp } from "@/lib/keyboard/sounds";
import { codeOf, fresh, isModifier, step, STUCK_AFTER } from "@/lib/keyboard/test";
import { play } from "@/lib/games/sounds";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

const sizeNames: Record<Size, string> = { full: "Full size", compact: "No numpad", laptop: "Laptop" };
const locks = ["CapsLock", "NumLock", "ScrollLock"] as const;

const never = () => () => undefined;
const onMac = () => /Mac|iPhone|iPad/.test(navigator.platform);
/** What most people sit at: on a Mac a laptop, and elsewhere we start with all the keys. */
const useOwnKeyboard = () => useSyncExternalStore(never, () => (onMac() ? "mac:laptop" : "windows:full"), () => "windows:full");

/** Keys that keep their usual work while the test has not begun, so the page can be used without a mouse. */
const steers = /^(Enter|NumpadEnter|Space|Arrow(Up|Down|Left|Right)|Home|End|PageUp|PageDown)$/;

/** Lights up the keys that are pressed, and says which ones do not answer. */
export function KeyboardTester() {
  const [saved, save] = useSaved("allfreetools.keyboard");
  const own = useOwnKeyboard();
  const [system, size] = (/^(windows|mac):(full|compact|laptop)$/.test(saved ?? "") ? saved! : own).split(":") as [System, Size];
  const layout = getLayout(system, size);

  const [test, dispatch] = useReducer(step, fresh);
  /** The test takes every key, also Tab and the arrows. */
  const [listening, setListening] = useState(false);
  /** People said that they pressed them all. */
  const [ended, setEnded] = useState(false);
  /** Keys that this keyboard does not have. */
  const [out, setOut] = useState<readonly string[]>([]);
  const [lights, setLights] = useState<readonly string[]>([]);
  const [waves, setWaves] = useState<readonly Wave[]>([]);
  const [checkedAt, setCheckedAt] = useState(0);
  const page = useRef<HTMLDivElement>(null);
  const deck = useRef<HTMLDivElement>(null);
  const lastEscape = useRef(-1);
  const waveId = useRef(0);

  const caps = testable(layout);
  const wanted = caps.filter((code) => !out.includes(code));
  const missing = wanted.filter((code) => !test.keys[code]);
  const working = wanted.length - missing.length;
  const begun = Object.keys(test.keys).length > 0;
  const finished = missing.length === 0;
  const stuck = test.down.filter((code) => checkedAt - test.keys[code].downAt >= STUCK_AFTER - 50);
  const others = Object.keys(test.keys).filter((code) => !caps.includes(code));

  const stateOf = (code: string): CapState => {
    const record = test.keys[code];
    if (stuck.includes(code)) return "trouble";
    if (test.down.includes(code)) return "down";
    if (record) return record.twice ? "trouble" : "works";
    if (out.includes(code)) return "out";
    return ended ? "missing" : "new";
  };

  function capAt(code: string) {
    return deck.current?.querySelector<HTMLElement>(`[data-code="${code}"]`);
  }

  function pressed(code: string, event: KeyboardEvent) {
    dispatch({ type: "press", code, key: event.key, keyCode: event.keyCode, at: event.timeStamp });
    const cap = capAt(code);
    const wide = cap ? cap.offsetWidth / cap.offsetHeight : 1;
    keyDown(wide);
    if (!cap) return;
    const box = cap.getBoundingClientRect();
    const board = deck.current!.getBoundingClientRect();
    const id = ++waveId.current;
    setWaves((now) => [...now.slice(-7), { id, x: box.left + box.width / 2 - board.left, y: box.top + box.height / 2 - board.top }]);
  }

  /** For keys of which only one half arrives: they light up for a moment. */
  function flash(code: string, event: KeyboardEvent) {
    const at = event.timeStamp;
    pressed(code, event);
    setTimeout(() => dispatch({ type: "release", code, at: at + 140 }), 140);
  }

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("input, textarea, select, [contenteditable]") || document.querySelector("[role=dialog]")) return;
    // Further down the page, the keys scroll as usual.
    const box = page.current!.getBoundingClientRect();
    if (box.bottom < 160 || box.top > innerHeight - 40) return;
    const code = codeOf(event);
    if (!code) return;
    const goesDown = event.type === "keydown";

    // On the first real key, the test takes over. Tab, Esc and shortcuts still belong to the page before that.
    let taken = listening;
    if (goesDown && !taken && !event.repeat && !event.ctrlKey && !event.metaKey && !event.altKey && !isModifier(code) && code !== "Tab" && code !== "Escape" && !(steers.test(code) && target?.closest("button, a, summary, [role=radio], [role=switch]"))) {
      taken = true;
      setListening(true);
    }
    if (taken) {
      event.preventDefault();
      event.stopPropagation();
    }

    const isDown = test.down.includes(code);
    if (goesDown) {
      if (event.repeat) {
        // It was already down when the page opened, or came back from another window.
        if (!isDown) pressed(code, event);
        return;
      }
      if (code === "Escape") {
        if (listening && event.timeStamp - lastEscape.current < 700) setListening(false);
        lastEscape.current = event.timeStamp;
      }
      // A Mac says when Caps Lock goes on, and when it goes off, but not when the key comes up.
      if (code === "CapsLock" && onMac()) flash(code, event);
      else pressed(code, event);
    } else if (isDown) {
      dispatch({ type: "release", code, at: event.timeStamp });
      const cap = capAt(code);
      keyUp(cap ? cap.offsetWidth / cap.offsetHeight : 1);
      // While Command is down, a Mac does not say when other keys come up.
      if (/^Meta/.test(code) && onMac()) dispatch({ type: "forget", codes: test.down.filter((other) => !isModifier(other)) });
    } else if (code === "PrintScreen" || (code === "CapsLock" && onMac())) {
      // Windows says nothing until Print Screen comes up.
      flash(code, event);
    }

    // With both Shift keys down, Windows only tells about the last one that comes up.
    const over = (["Shift", "Control", "Alt", "Meta"] as const).filter((name) => !event.getModifierState(name) && !(goesDown && code.startsWith(name)));
    const lost = test.down.filter((other) => other !== code && over.some((name) => new RegExp(`^${name}(Left|Right)$`).test(other)));
    if (lost.length) dispatch({ type: "forget", codes: lost });

    const now = locks.filter((name) => event.getModifierState(name));
    if (now.join() !== lights.join()) setLights(now);
  });

  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey(event);
    // Before anyone else, so that "/" does not open the search in the middle of a test.
    window.addEventListener("keydown", listen, { capture: true });
    window.addEventListener("keyup", listen, { capture: true });
    // Another window gets the keys now, and with them the news that they came up.
    const forget = () => dispatch({ type: "forget" });
    window.addEventListener("blur", forget);
    return () => {
      window.removeEventListener("keydown", listen, { capture: true });
      window.removeEventListener("keyup", listen, { capture: true });
      window.removeEventListener("blur", forget);
    };
  }, []);

  // Looks again when the key that is down longest could be stuck.
  useEffect(() => {
    const waiting = test.down.map((code) => test.keys[code].downAt + STUCK_AFTER - performance.now()).filter((left) => left > 0);
    if (!waiting.length) return;
    const timer = setTimeout(() => setCheckedAt(performance.now()), Math.min(...waiting));
    return () => clearTimeout(timer);
  }, [test.down, test.keys, checkedAt]);

  useEffect(() => {
    if (finished && begun) play("win", { after: 0.25 });
  }, [finished, begun]);

  function reset() {
    dispatch({ type: "reset" });
    setEnded(false);
    setListening(false);
    setOut([]);
    setWaves([]);
  }

  const choose = (nextSystem: System, nextSize: Size) => save(`${nextSystem}:${sizesOf(nextSystem).includes(nextSize) ? nextSize : "laptop"}`);
  const message = finished ? "Every key works" : begun ? `${missing.length} to go` : "Press every key once";

  return (
    // A click leaves the focus on what was clicked, and then the space bar would press it again.
    <div ref={page} onClick={(event) => event.detail && document.activeElement instanceof HTMLElement && document.activeElement.matches("button") && document.activeElement.blur()}>
      <GamePage
        sample={() => keyDown(1)}
        options={
          <>
            <Segmented
              label="Kind of keyboard"
              value={system}
              onChange={(next) => choose(next, size)}
              options={[
                { value: "windows", label: "Windows" },
                { value: "mac", label: "Mac" },
              ]}
              className="max-sm:flex-1"
            />
            <Segmented label="Size" value={size} onChange={(next) => choose(system, next)} options={sizesOf(system).map((value) => ({ value, label: sizeNames[value] }))} className="max-lg:order-last max-lg:basis-full xl:*:px-4" />
            <div className="grid grid-cols-2 gap-2 max-lg:order-last max-lg:basis-full max-sm:[&>:first-child]:col-span-2 sm:grid-cols-3 sm:gap-3 lg:flex">
              <Chip name="Working" value={`${working} of ${wanted.length}`} tone="amber" />
              <Chip name="Down now" value={test.down.length} />
              <Chip name="Most at once" value={test.most} />
            </div>
          </>
        }
        stage={
          <>
            <p className="mb-3 hidden items-center gap-3 rounded-control bg-amber/20 px-3.5 py-3 text-sm pointer-coarse:flex">
              <Keyboard aria-hidden className="size-5 shrink-0" strokeWidth={1.75} />
              Connect a real keyboard by USB or Bluetooth. The one on your screen cannot be tested here.
            </p>
            <Deck ref={deck} layout={layout} system={system} stateOf={stateOf} lights={lights} message={message} finished={finished} waves={waves} label={`Drawing of your keyboard. ${working} of ${wanted.length} keys work.`} />
            <div className="mt-3 flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-2 text-sm">
              <ul aria-label="What the colors mean" className="flex flex-wrap gap-x-5 gap-y-1.5 text-muted-foreground">
                <Legend color="border border-input bg-card" name="Not pressed yet" />
                <Legend color="bg-amber" name="Down now" />
                <Legend color="bg-brand" name="Works" />
                <Legend color="bg-error" name="Has a problem" />
                {ended && missing.length > 0 && <Legend color="border border-[#e9a79f] bg-error-soft" name="No answer" />}
              </ul>
              <div className="flex items-center gap-3">
                <p role="status" className="text-muted-foreground">
                  {listening ? "All keys go to the test. Press Esc twice to get them back." : "Press any key to start."}
                </p>
                {listening && (
                  <button type="button" onClick={() => setListening(false)} className="h-9 rounded-control px-3 font-medium text-brand-text transition-colors duration-120 hover:bg-brand-soft">
                    Stop
                  </button>
                )}
              </div>
            </div>
          </>
        }
        side={
          <>
            <LastKey press={test.recent[0]} recent={test.recent} system={system} down={test.down} />
            {others.length > 0 && (
              <div className="mt-5 border-t pt-5">
                <h2 className="text-sm font-medium">Other keys that work</h2>
                <p className="mt-1 text-sm text-muted-foreground">{others.map((code) => nameOf(code, system).name).join(", ")}</p>
              </div>
            )}
          </>
        }
      >
        <Checks
          test={test}
          system={system}
          wanted={wanted}
          missing={missing}
          stuck={stuck}
          out={out}
          ended={ended}
          onEnd={setEnded}
          onOut={(code) => setOut((now) => (now.includes(code) ? now.filter((one) => one !== code) : [...now, code]))}
          onReset={reset}
        />
        <Together test={test} system={system} />
        <SystemKeys system={system} />
      </GamePage>
    </div>
  );
}

function Legend({ color, name }: { color: string; name: string }) {
  return (
    <li className="flex items-center gap-2">
      <span aria-hidden className={cn("size-3.5 rounded-[0.1875rem]", color)} />
      {name}
    </li>
  );
}
