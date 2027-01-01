"use client";

import { Baby, Droplet, Milk, User } from "lucide-react";

import { Care, readWeight, SystemSetting, turnWeight, WeightField, type System } from "@/components/health/parts";
import { PictureChoice } from "@/components/home/parts";
import { Segmented, Setting, ToggleRow } from "@/components/image/fields";
import { Panel } from "@/components/money/parts";
import { ResetButton } from "@/components/time/parts";
import { CopyLink, layout, Row } from "@/components/units/parts";
import { drinksFor, LB, OUNCE, type Condition } from "@/lib/health/body";
import { toIso } from "@/lib/time/calendar";
import { useForm } from "@/lib/use-form";
import { useToday } from "@/lib/use-now";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

type Form = Record<"system" | "weight" | "minutes" | "hot" | "condition" | "glass", string>;
const blank: Form = { system: "us", weight: "", minutes: "0", hot: "no", condition: "none", glass: "12" };
const sizes = ["8", "12", "16", "24"] as const;
const allowed = { system: ["us", "metric"], minutes: ["0", "30", "60", "90", "120"], hot: ["no", "yes"], condition: ["none", "pregnant", "nursing"], glass: sizes } as const;
const icons = { none: User, pregnant: Baby, nursing: Milk };
const MOST = 24;

/** How much to drink in a day, and a glass that fills up while people do it. */
export function WaterIntake() {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const system = form.system as System;
  const weight = readWeight(form.weight, system);
  const condition = form.condition as Condition;
  const today = useToday();
  const [saved, save] = useSaved("allfreetools.water");
  const day = today && toIso(today);
  const [savedDay, savedAmount] = (saved ?? "").split(" ");
  /** Ounces that were ticked off today. Tomorrow begins with an empty glass. */
  const drunk = day && savedDay === day ? Number(savedAmount) || 0 : 0;

  const result = weight.value === undefined ? undefined : drinksFor({ lb: weight.value / LB, minutes: Number(form.minutes), hot: form.hot === "yes", condition });
  const glass = Number(form.glass);
  const glasses = result ? Math.min(MOST, Math.max(1, Math.round(result.ounces / glass))) : 8;
  const full = Math.min(glasses, Math.round(drunk / glass));
  const amount = (ounces: number) => (system === "us" ? `${Math.round(ounces)} oz` : ounces * OUNCE >= 995 ? `${((ounces * OUNCE) / 1000).toFixed(1)} L` : `${Math.round((ounces * OUNCE) / 10) * 10} ml`);
  const other = (ounces: number) => (system === "us" ? `${((ounces * OUNCE) / 1000).toFixed(1)} liters` : `${Math.round(ounces)} ounces`);

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="grid gap-4 sm:grid-cols-2">
          <WeightField system={system} value={form.weight} onChange={(value) => set({ weight: value })} problem={weight.problem} />
          <div>
            <p className="mb-2 text-sm leading-5 font-medium">Exercise today</p>
            <Segmented label="Exercise today" value={form.minutes} onChange={(value) => set({ minutes: value })} options={["0", "30", "60", "90", "120"].map((value) => ({ value, label: value === "0" ? "None" : value === "120" ? "2 h" : `${value} min` }))} className="h-14 *:h-full *:px-1 max-[26rem]:*:text-[0.8125rem] md:h-15" />
          </div>
        </div>
        <div className="mt-6 grid gap-6 rounded-panel bg-brand-tint p-4 md:grid-cols-[15rem_minmax(0,1fr)] md:items-center md:p-6 lg:gap-10">
          <Glass part={full / glasses} />
          <div>
            <p className="text-sm font-medium text-muted-foreground">{result ? "Drink about" : "Your drinks for a day"}</p>
            <div aria-live="polite">
              <p className="text-[clamp(2.25rem,7vw,3.5rem)] leading-tight font-semibold tracking-[-0.03em] tabular-nums">{result ? amount(result.ounces) : "–"}</p>
              <p className="text-muted-foreground tabular-nums">{result ? `a day, or ${other(result.ounces)}` : "Type your weight."}</p>
            </div>
            <p className="mt-5 text-sm font-medium">
              {glasses} glasses of {amount(glass)}
            </p>
            <div role="group" aria-label="Glasses you drank today" className="mt-2 -ml-1 flex flex-wrap">
              {Array.from({ length: glasses }, (_, index) => {
                const done = index < full;
                return (
                  <button
                    key={index}
                    type="button"
                    disabled={!result}
                    aria-pressed={done}
                    aria-label={`Glass ${index + 1}`}
                    // A tap on the last full glass empties it again.
                    onClick={() => day && save(`${day} ${(index + 1 === full ? index : index + 1) * glass}`)}
                    className="group grid h-12 w-10 place-items-center"
                  >
                    <svg aria-hidden viewBox="0 0 28 34" className="h-9 transition-transform duration-120 group-enabled:group-hover:-translate-y-0.5">
                      <path d="M4 3h20l-2.4 26a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8Z" fill="#fff" />
                      <path d="M5 11h18l-1.7 17.6a1.6 1.6 0 0 1-1.6 1.4H8.3a1.6 1.6 0 0 1-1.6-1.4Z" fill="#38a3db" className={cn("origin-bottom transition-transform duration-350 ease-lift", !done && "scale-y-0")} style={{ transformBox: "fill-box" }} />
                      <path d="M4 3h20l-2.4 26a2 2 0 0 1-2 1.8H8.4a2 2 0 0 1-2-1.8Z" fill="none" stroke={done ? "#1f7fb3" : "color-mix(in oklab, var(--tone) 45%, white)"} strokeWidth={2} strokeLinejoin="round" />
                    </svg>
                  </button>
                );
              })}
            </div>
            <p role="status" className="mt-1 min-h-6 text-sm text-muted-foreground">
              {!result ? "" : full >= glasses ? "Done for today." : full ? `${full} of ${glasses} today. This browser remembers them until midnight.` : "Tap a glass when you finish it."}
            </p>
          </div>
        </div>
        <div className="mt-4 flex justify-end">
          <ResetButton
            disabled={untouched && !drunk}
            onClick={() => {
              reset();
              save(null);
            }}
          />
        </div>
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <SystemSetting names={["Pounds, ounces", "Kilograms, liters"]} system={system} onChange={(next) => set({ system: next, weight: turnWeight(form.weight, next) })} />
        <Setting title="Your glass">
          <Segmented label="Size of your glass" value={form.glass as (typeof sizes)[number]} onChange={(value) => set({ glass: value })} options={sizes.map((value) => ({ value, label: amount(Number(value)) }))} className="*:px-1" />
        </Setting>
        <Setting title="Today">
          <PictureChoice<Condition>
            label="Pregnancy"
            value={condition}
            onChange={(value) => set({ condition: value })}
            options={(["none", "pregnant", "nursing"] as const).map((value) => {
              const Icon = icons[value];
              return { value, name: { none: "Neither", pregnant: "Pregnant", nursing: "Nursing" }[value], picture: <Icon aria-hidden className="size-5" strokeWidth={1.75} /> };
            })}
          />
          <div className="mt-4">
            <ToggleRow label="A hot day" note="Adds two cups" checked={form.hot === "yes"} onChange={(hot) => set({ hot: hot ? "yes" : "no" })} />
          </div>
        </Setting>
        <Care>With a heart, kidney or liver disease, too much water can harm you. Then your doctor sets the amount. Never drink more than 48 ounces (1.4 liters) in an hour.</Care>
        <Setting title="Share">
          <CopyLink thing="result" hash={result ? link : undefined} />
        </Setting>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 lg:grid-cols-2 xl:gap-6">
        <Panel id="parts" title="How it adds up" hint={`${result ? "" : "An example for 150 pounds. "}Half an ounce for each pound you weigh, and more for exercise, heat, a pregnancy or nursing.`}>
          <dl className="mt-2">
            {(result ?? drinksFor({ lb: 150, minutes: 30, hot: false, condition: "none" })).parts.map((part) => (
              <Row key={part.name} name={part.name} value={amount(part.ounces)} />
            ))}
          </dl>
        </Panel>
        <Panel id="average" title="What healthy adults drink" hint="All drinks together, by the National Academies. Food adds about a fifth more.">
          <dl className="mt-2">
            <Row name="Women" value={system === "us" ? "74 oz, about 9 cups" : "2.2 L"} />
            <Row name="Men" value={system === "us" ? "101 oz, about 13 cups" : "3.0 L"} />
          </dl>
          <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground">
            <Droplet aria-hidden className="mt-0.5 size-4 shrink-0 text-[#1f7fb3]" />
            Coffee, tea and milk count too. For most people, thirst is a good guide.
          </p>
        </Panel>
      </div>
    </div>
  );
}

function Glass({ part }: { part: number }) {
  const top = 214 - part * 176;
  return (
    <svg role="img" aria-label={`A glass that is ${Math.round(part * 100)}% full`} viewBox="0 0 200 240" className="mx-auto h-56 md:h-64">
      <defs>
        <clipPath id="glass-inside">
          <path d="M30 20h140l-15 188a12 12 0 0 1-12 11H57a12 12 0 0 1-12-11Z" />
        </clipPath>
      </defs>
      <path d="M22 12h156l-17 199a18 18 0 0 1-18 17H57a18 18 0 0 1-18-17Z" fill="#fff" />
      <g clipPath="url(#glass-inside)">
        <g className="transition-transform duration-700 ease-lift" style={{ transform: `translateY(${top}px)` }}>
          <path className="water-wave" d="M-200 6q25-10 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v240h-400Z" fill="#8fd0ef" />
          <path className="water-wave [animation-delay:-1.4s]" d="M-200 11q25-10 50 0t50 0 50 0 50 0 50 0 50 0 50 0 50 0v240h-400Z" fill="#38a3db" />
        </g>
      </g>
      <path d="M22 12h156l-17 199a18 18 0 0 1-18 17H57a18 18 0 0 1-18-17Z" fill="none" stroke="color-mix(in oklab, var(--tone) 40%, white)" strokeWidth={4} strokeLinejoin="round" />
      <text x={100} y={118} textAnchor="middle" fontSize={38} fontWeight={600} fill="#16181d" className="tabular-nums">
        {Math.round(part * 100)}%
      </text>
    </svg>
  );
}
