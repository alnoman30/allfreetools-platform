"use client";

import { useEffect, useEffectEvent, useMemo, useRef, useState } from "react";
import { Check, Copy, Download, Flag, Maximize, Minimize, Pause, Play, RotateCcw } from "lucide-react";

import { Setting, ToggleRow } from "@/components/image/fields";
import { layout, Row } from "@/components/units/parts";
import { Button } from "@/components/ui/button";
import { csv, save as saveFile } from "@/lib/save-file";
import { elapsed, lap, listLaps, MAX_LAPS, readWatch, start, stop, stopped, writeWatch, type Lap, type Watch } from "@/lib/time/stopwatch";
import { useFullscreen } from "@/lib/use-fullscreen";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";


/** A stopwatch that goes by the clock of the device, so it stays right in a hidden tab and after a reload. */
export function Stopwatch({ aside }: { aside: React.ReactNode }) {
  const [saved, save] = useSaved("allfreetools.stopwatch");
  const watch = useMemo(() => readWatch(saved), [saved]);
  const [awake, setAwake] = useState(true);
  const running = watch.since !== undefined;
  const used = running || watch.before > 0;
  const laps = useMemo(() => listLaps(watch.laps), [watch.laps]);

  const change = (next: Watch) => save(next === stopped ? null : JSON.stringify(next));
  const toggle = () => change(running ? stop(watch, Date.now()) : start(watch, Date.now()));
  const mark = () => running && change(lap(watch, Date.now()));
  const reset = () => !running && change(stopped);

  const onKey = useEffectEvent((event: KeyboardEvent) => {
    const target = event.target as HTMLElement;
    if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;
    // Buttons and fields keep their own keys.
    if (target.closest("input, textarea, select, [contenteditable]") || (event.key === " " && target.closest("button, a, summary, [role=switch]"))) return;
    const action = { " ": toggle, l: mark, r: reset }[event.key.toLowerCase()];
    if (!action) return;
    event.preventDefault();
    action();
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKey(event);
    window.addEventListener("keydown", listen);
    return () => window.removeEventListener("keydown", listen);
  }, []);

  useWakeLock(running && awake);
  useTabTitle(watch);

  return (
    <div className={layout.page}>
      <Face watch={watch} running={running} used={used} onToggle={toggle} onLap={mark} onReset={reset} />
      <div className="lg:row-span-2">
        <Details laps={laps} watch={watch} awake={awake} onAwake={setAwake} />
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>
      <Laps laps={laps} />
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

/** Mouse clicks give the space key back to the stopwatch. With the keyboard, the focus stays where it is. */
const once = (action: () => unknown) => (event: React.MouseEvent<HTMLButtonElement>) => {
  if (event.detail) event.currentTarget.blur();
  action();
};

function Face({ watch, running, used, onToggle, onLap, onReset }: { watch: Watch; running: boolean; used: boolean; onToggle: () => void; onLap: () => void; onReset: () => void }) {
  const frame = useRef<HTMLDivElement>(null);
  const digits = useRef<HTMLParagraphElement>(null);
  const current = useRef<HTMLSpanElement>(null);
  const full = useFullscreen(frame);

  // The numbers change with every picture on the screen, so they are written past React.
  useEffect(() => {
    let request = 0;
    const draw = () => {
      const time = elapsed(watch, Date.now());
      digits.current!.textContent = writeWatch(time);
      // From an hour on there is one more number to fit in.
      digits.current!.toggleAttribute("data-long", time >= 3_600_000);
      if (current.current) current.current.textContent = writeWatch(time - (watch.laps.at(-1) ?? 0));
      if (watch.since !== undefined) request = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(request);
  }, [watch]);

  return (
    <div ref={frame} className={cn(layout.card, "relative", full.on && "flex flex-col items-center justify-center rounded-none border-0")}>
      {full.able && (
        <button type="button" aria-label={full.on ? "Leave full screen" : "Full screen"} title={full.on ? "Leave full screen" : "Full screen"} onClick={once(full.toggle)} className="absolute top-3 right-3 z-10 grid size-11 place-items-center rounded-control text-brand-text transition-colors duration-120 hover:bg-brand-soft/70 md:top-4 md:right-4 [&_svg]:size-5 [&_svg]:stroke-[1.75]">
          {full.on ? <Minimize /> : <Maximize />}
        </button>
      )}
      <div className="py-8 text-center md:py-14">
        <p
          ref={digits}
          role="timer"
          aria-label="Time"
          className={cn("font-semibold tracking-[-0.04em] whitespace-nowrap tabular-nums", full.on ? "text-[min(34vh,19vw)] data-long:text-[min(34vh,14.5vw)]" : "text-[clamp(3.25rem,18vw,8.5rem)] data-long:text-[clamp(2.5rem,13.5vw,6.5rem)] lg:text-[clamp(6rem,9.5vw,8.5rem)] lg:data-long:text-[clamp(4.5rem,7.5vw,6.5rem)]", "leading-none")}
        >
          00:00.00
        </p>
        <p className={cn("mt-4 h-7 text-lead text-muted-foreground tabular-nums md:mt-6", full.on && "text-h3")}>
          {watch.laps.length > 0 ? (
            <>
              Lap {watch.laps.length + 1} <span ref={current} className="ml-1 font-semibold text-foreground" />
            </>
          ) : running ? (
            "Running"
          ) : used ? (
            "Stopped"
          ) : (
            "Ready"
          )}
        </p>
      </div>
      <div className={cn("mx-auto grid w-full max-w-88 grid-cols-2 gap-3 md:mb-4 md:max-w-104", full.on && "mt-6")}>
        <Button className="h-14 text-lg" onClick={once(onToggle)}>
          {running ? <Pause className="fill-current" /> : <Play className="fill-current" />}
          {running ? "Stop" : used ? "Resume" : "Start"}
        </Button>
        {running || !used ? (
          <Button variant="outline" className="h-14 text-lg" disabled={!running || watch.laps.length >= MAX_LAPS} onClick={once(onLap)}>
            <Flag strokeWidth={1.75} />
            Lap
          </Button>
        ) : (
          <Button variant="outline" className="h-14 text-lg" onClick={once(onReset)}>
            <RotateCcw strokeWidth={1.75} />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}

function Details({ laps, watch, awake, onAwake }: { laps: readonly Lap[]; watch: Watch; awake: boolean; onAwake: (on: boolean) => void }) {
  const best = laps.find((item) => item.mark === "fastest");
  const worst = laps.find((item) => item.mark === "slowest");
  const total = laps.at(-1)?.total ?? 0;
  const write = (item?: Lap) => (item ? `${writeWatch(item.time)}, lap ${item.number}` : "–");
  return (
    <div className="rounded-panel border border-input bg-card p-5">
      <Setting title="Laps">
        <dl className="-my-3">
          <Row name="Count" value={String(laps.length)} />
          <Row name="Average" value={laps.length ? writeWatch(total / laps.length) : "–"} />
          <Row name="Fastest" value={write(best)} />
          <Row name="Slowest" value={write(worst)} />
        </dl>
      </Setting>
      <div className="border-t py-5 pointer-coarse:hidden">
        <Setting title="Keys">
          <dl className="grid gap-2.5 text-sm">
            {[
              ["Space", watch.since === undefined ? "Start" : "Stop"],
              ["L", "Lap"],
              ["R", "Reset, once it is stopped"],
            ].map(([key, name]) => (
              <div key={key} className="flex items-center gap-3">
                <dt>
                  <kbd className="grid h-7 min-w-7 place-items-center rounded-chip border border-input bg-subtle px-2 font-sans font-medium">{key}</kbd>
                </dt>
                <dd className="text-muted-foreground">{name}</dd>
              </div>
            ))}
          </dl>
        </Setting>
      </div>
      <Setting title="While it runs">
        <ToggleRow label="Keep the screen on" note="So a phone does not lock in the middle of a run." checked={awake} onChange={onAwake} />
      </Setting>
    </div>
  );
}

function Laps({ laps }: { laps: readonly Lap[] }) {
  const [copied, setCopied] = useState<number>();
  const most = Math.max(1, ...laps.map((item) => item.time));
  const rows = [["Lap", "Time", "Total"], ...laps.map((item) => [String(item.number), writeWatch(item.time), writeWatch(item.total)])];
  const done = laps.length > 0 && copied === laps.length;
  return (
    <section aria-labelledby="laps-title" className="rounded-panel border border-input bg-card p-4 pt-5 md:p-6">
      <div className="flex min-h-11 flex-wrap items-center justify-between gap-3">
        <h2 id="laps-title" className="text-h4 font-semibold">
          Laps
        </h2>
        {laps.length > 0 && (
          <div className="flex gap-2">
            <Button size="sm" variant="outline" className="h-11 sm:h-9" onClick={once(() => navigator.clipboard.writeText(rows.map((row) => row.join("\t")).join("\n")).then(() => setCopied(laps.length), () => undefined))}>
              {done ? <Check className="text-success" /> : <Copy strokeWidth={1.75} />}
              {done ? "Copied" : "Copy"}
            </Button>
            <Button size="sm" variant="outline" className="h-11 sm:h-9" onClick={once(() => saveFile(csv(rows), "laps.csv"))}>
              <Download strokeWidth={1.75} />
              CSV
            </Button>
          </div>
        )}
      </div>
      {laps.length === 0 ? (
        <p className="mt-1 text-muted-foreground">Press Lap while the stopwatch runs. Every lap gets a line here, with the fastest and the slowest marked.</p>
      ) : (
        <div data-lenis-prevent className="mt-2 max-h-120 overflow-y-auto [scrollbar-width:thin]" tabIndex={laps.length > 8 ? 0 : undefined} role={laps.length > 8 ? "region" : undefined} aria-label={laps.length > 8 ? "All laps" : undefined}>
          <table className="w-full tabular-nums">
            <thead>
              <tr className="border-b text-sm text-muted-foreground [&_th]:sticky [&_th]:top-0 [&_th]:z-10 [&_th]:h-10 [&_th]:bg-card [&_th]:font-medium">
                <th scope="col" className="w-14 text-left">
                  Lap
                </th>
                <th scope="col" className="text-left">
                  Time
                </th>
                <th scope="col" className="text-right">
                  Total
                </th>
              </tr>
            </thead>
            <tbody>
              {laps.toReversed().map((item) => (
                <tr key={item.number} className="border-b last:border-b-0">
                  <td className="h-13 text-muted-foreground">{item.number}</td>
                  <td>
                    <span className="flex items-center gap-4">
                      <span className="w-22 font-semibold">{writeWatch(item.time)}</span>
                      <span aria-hidden className="h-2 max-w-60 flex-1 rounded-full bg-muted max-sm:hidden">
                        <span className={cn("block h-full rounded-full", item.mark === "fastest" ? "bg-success" : item.mark === "slowest" ? "bg-amber" : "bg-brand-line/45")} style={{ width: `${(item.time / most) * 100}%` }} />
                      </span>
                      {item.mark && <span className={cn("rounded-chip px-2 py-0.5 text-sm font-medium", item.mark === "fastest" ? "bg-success-soft text-success" : "bg-amber/20 text-on-amber")}>{item.mark === "fastest" ? "Fastest" : "Slowest"}</span>}
                    </span>
                  </td>
                  <td className="text-right text-muted-foreground">{writeWatch(item.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

/** Keeps the screen on. Browsers let go of it in a hidden tab, so it is asked for again on the way back. */
function useWakeLock(on: boolean) {
  useEffect(() => {
    if (!on || !("wakeLock" in navigator)) return;
    let lock: WakeLockSentinel | undefined;
    let over = false;
    const ask = async () => {
      if (document.hidden) return;
      try {
        const next = await navigator.wakeLock.request("screen");
        if (over) void next.release();
        else lock = next;
      } catch {
        // A low battery can be a reason to say no. The stopwatch runs on all the same.
      }
    };
    void ask();
    document.addEventListener("visibilitychange", ask);
    return () => {
      over = true;
      document.removeEventListener("visibilitychange", ask);
      void lock?.release();
    };
  }, [on]);
}

/** The time in the browser tab, once a second while it runs. */
function useTabTitle(watch: Watch) {
  useEffect(() => {
    if (watch.since === undefined) return;
    const title = document.title;
    const show = () => {
      document.title = `${writeWatch(elapsed(watch, Date.now())).slice(0, -3)} Stopwatch`;
    };
    show();
    const timer = setInterval(show, 1000);
    return () => {
      clearInterval(timer);
      document.title = title;
    };
  }, [watch]);
}
