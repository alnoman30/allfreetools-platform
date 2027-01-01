"use client";

import NextLink from "next/link";
import { Armchair, ArrowRight, Bike, Dumbbell, Footprints, Trophy } from "lucide-react";

import { Care, HeightField, readHeight, readWeight, SexField, SystemSetting, turnHeight, turnWeight, WeightField, whole, type System } from "@/components/health/parts";
import { PictureChoice } from "@/components/home/parts";
import { Setting } from "@/components/image/fields";
import { Callout, Field, Panel } from "@/components/money/parts";
import { Answer, ResetButton } from "@/components/time/parts";
import { CopyLink, layout } from "@/components/units/parts";
import { activities, bmi, goals, lowest, restingCalories, restingFromLean, type Activity, type Sex } from "@/lib/health/body";
import { check } from "@/lib/money/format";
import { useForm } from "@/lib/use-form";
import { cn } from "@/lib/utils";

type Form = Record<"system" | "sex" | "age" | "height" | "weight" | "activity" | "fat", string>;
const blank: Form = { system: "us", sex: "female", age: "", height: "", weight: "", activity: "light", fat: "" };
const allowed = { system: ["us", "metric"], sex: ["female", "male"], activity: activities.map(({ id }) => id) } as const;
const icons = { sitting: Armchair, light: Footprints, medium: Bike, active: Dumbbell, athlete: Trophy };

/** The calories someone uses in a day, at rest and with everything they do. */
export function Tdee() {
  const { form, set, reset, untouched, link } = useForm<Form>(blank, allowed);
  const system = form.system as System;
  const sex = form.sex as Sex;
  const age = check(form.age, { min: 18, max: 100, whole: true, hint: "This works for adults from 18 to 100. For children and teens, ask a doctor." });
  const height = readHeight(form.height, system);
  const weight = readWeight(form.weight, system);
  const fat = check(form.fat, { min: 3, max: 70, hint: "Type a number from 3 to 70." });
  const activity = activities.find(({ id }) => id === form.activity)!;
  const ready = age.value !== undefined && height.value !== undefined && weight.value !== undefined;
  const rest = ready ? (fat.value === undefined ? restingCalories({ sex, kg: weight.value!, cm: height.value!, age: age.value! }) : restingFromLean(weight.value!, fat.value)) : undefined;
  const total = rest && rest * activity.factor;
  const thin = ready && bmi(weight.value!, height.value!) < 18.5;
  const floor = lowest(sex);

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.8fr)_minmax(0,1.1fr)_minmax(0,1fr)]">
          <SexField value={sex} onChange={(next) => set({ sex: next })} />
          <Field label="Age" placeholder="35" value={form.age} onChange={(value) => set({ age: value })} problem={age.problem} />
          <HeightField system={system} value={form.height} onChange={(value) => set({ height: value })} problem={height.problem} />
          <WeightField system={system} value={form.weight} onChange={(value) => set({ weight: value })} problem={weight.problem} />
        </div>
        <div className="mt-5 mb-2 flex items-center justify-between">
          <p className="text-sm font-medium">How active are you?</p>
          <div className="-mr-3">
            <ResetButton disabled={untouched} onClick={reset} />
          </div>
        </div>
        <PictureChoice<Activity>
          label="How active are you?"
          value={activity.id}
          onChange={(value) => set({ activity: value })}
          options={activities.map(({ id, name }) => {
            const Icon = icons[id];
            return { value: id, name, picture: <Icon aria-hidden className="size-5" strokeWidth={1.75} /> };
          })}
        />
        <p className="mt-2 text-sm text-muted-foreground">{activity.note}.</p>
        <Answer className="mt-5" title="You use about" copyText={total ? `${whole(total)} calories a day` : undefined} note={total ? `${whole(total * 7)} calories a week` : "Fill in the four fields."}>
          {total ? `${whole(total)} calories a day` : "–"}
        </Answer>
        <div className="mt-5" aria-hidden={!total}>
          <div aria-hidden className="flex h-11 gap-0.5 overflow-hidden rounded-control text-sm font-medium">
            <span className="flex items-center bg-brand px-3.5 whitespace-nowrap text-white transition-[flex-grow] duration-350 ease-lift" style={{ flex: `${1 / activity.factor} 1 0%` }}>
              At rest
            </span>
            <span className="flex min-w-24 items-center bg-amber px-3.5 whitespace-nowrap text-on-amber transition-[flex-grow] duration-350 ease-lift" style={{ flex: `${1 - 1 / activity.factor} 1 0%` }}>
              Moving
            </span>
          </div>
          <dl className="mt-2.5 flex justify-between gap-4 text-sm tabular-nums">
            <div>
              <dt className="sr-only">At rest</dt>
              <dd>
                <b className="font-semibold">{rest ? whole(rest) : "–"}</b> <span className="text-muted-foreground">to breathe, stay warm and think</span>
              </dd>
            </div>
            <div className="text-right">
              <dt className="sr-only">Moving</dt>
              <dd>
                <b className="font-semibold">{rest ? whole(total! - rest) : "–"}</b> <span className="text-muted-foreground">for all you do</span>
              </dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <SystemSetting system={system} onChange={(next) => set({ system: next, weight: turnWeight(form.weight, next), height: turnHeight(form.height, next) })} />
        <Setting title="If you know your body fat">
          <Field small label="Body fat" unit="%" placeholder="Not needed" value={form.fat} onChange={(value) => set({ fat: value })} problem={fat.problem} note={fat.value === undefined ? undefined : "Your age and height are not used now."} />
        </Setting>
        <Care>These are averages, and real people are often 10% above or below. If you are pregnant or ill, or if food worries you, talk to a doctor and not to a calculator.</Care>
        <Setting title="Share">
          <CopyLink thing="result" hash={total ? link : undefined} />
        </Setting>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 xl:gap-6">
        <Panel id="goals" title="What do you want to do?" hint="Calories a day. Tap one to split it into protein, carbs and fat.">
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {goals.map((goal) => {
              const value = total && total + goal.change;
              const closed = goal.change < 0 && (thin || (value !== undefined && value < floor));
              const name = system === "us" ? goal.name : goal.metric;
              const inner = (
                <>
                  <span className="block text-sm text-muted-foreground">{name}</span>
                  <span className={cn("mt-1 flex items-center justify-between gap-2 text-h3 font-semibold tabular-nums", closed && "text-h4 font-normal text-muted-foreground")}>
                    {closed ? "Not shown" : value ? whole(value) : "–"}
                    {value && !closed && <ArrowRight aria-hidden className="size-4.5 text-brand-text" strokeWidth={1.75} />}
                  </span>
                </>
              );
              const box = cn("block h-full rounded-control border p-4", goal.change === 0 ? "border-brand-line bg-brand-tint" : "border-border");
              return (
                <li key={goal.id}>
                  {value && !closed ? (
                    <NextLink href={`/tools/health-fitness/macro-calculator/#calories=${Math.round(value)}`} className={cn(box, "transition-colors duration-120 hover:border-brand-line")}>
                      {inner}
                    </NextLink>
                  ) : (
                    <div className={box}>{inner}</div>
                  )}
                </li>
              );
            })}
          </ul>
          {thin ? (
            <Callout title="Your weight is already low for your height">That is why we show no numbers for losing weight. A doctor can tell you what is good for you.</Callout>
          ) : total && total - 500 < floor ? (
            <Callout title={`We show nothing below ${floor.toLocaleString("en-US")} calories`}>Eating less than that is only safe with a doctor.</Callout>
          ) : null}
        </Panel>
        <Panel id="levels" title="If you move more, or less" hint="Your calories at each level of activity.">
          <ul className="mt-3">
            {activities.map((one) => (
              <li key={one.id}>
                <button type="button" aria-pressed={one.id === activity.id} onClick={() => set({ activity: one.id })} className="group grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 border-b px-1 py-3 text-left sm:grid-cols-[17rem_minmax(0,1fr)_4.5rem]">
                  <span>
                    <span className="block font-medium group-hover:text-brand-text group-aria-pressed:text-brand-text">{one.name}</span>
                    <span className="block text-sm text-muted-foreground">{one.note}</span>
                  </span>
                  <span aria-hidden className="h-2.5 overflow-hidden rounded-full bg-muted max-sm:order-last max-sm:col-span-2">
                    <span className={cn("block h-full rounded-full transition-[width] duration-350 ease-lift", one.id === activity.id ? "bg-brand" : "bg-brand/40")} style={{ width: `${(one.factor / 1.9) * 100}%` }} />
                  </span>
                  <span className="text-right text-h4 font-semibold tabular-nums">{rest ? whole(rest * one.factor) : "–"}</span>
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </div>
  );
}
