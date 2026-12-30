"use client";

import { useState } from "react";

import { Setting } from "@/components/image/fields";
import { HalfSwitch } from "@/components/time/parts";
import { ColumnConverter } from "@/components/units/column-converter";
import { CopyLink, Everyday, layout, Row, Sum, SwapButton, UnitBox } from "@/components/units/parts";
import { QuickTable, type QuickList } from "@/components/units/quick-table";
import { clockDigits, DAY, readTime, sayMilitary, writeMilitary, writeTime, type Half } from "@/lib/time/clock";
import { useNow } from "@/lib/use-now";
import { useHash } from "@/lib/use-hash";

interface State {
  box: "military" | "standard";
  text: string;
  /** For the standard time. */
  half: Half;
}

const START: State = { box: "military", text: "", half: "am" };

const row = (minutes: number) => [writeTime(minutes), sayMilitary(minutes)] as const;
const shape = { heads: ["Standard time", "Said out loud"] as const, row, columns: "grid-cols-[3.25rem_5.5rem_1fr]", flow: "md:columns-2" };
const lists: readonly QuickList[] = [
  { value: "hours", label: "Every hour", caption: "Military time for every hour of the day", values: Array.from({ length: 24 }, (_, hour) => hour * 60), wide: [0, 24], phone: [0, 12], more: "Show all 24 hours", ...shape },
  { value: "quarters", label: "Every 15 minutes", caption: "Military time for every quarter of an hour", values: Array.from({ length: 96 }, (_, index) => index * 15), wide: [24, 48], phone: [24, 36], more: "Show the whole day", ...shape },
];

const fromHash = (hash: string): State | undefined => (/^#\d{4}$/.test(hash) && readTime({ text: hash.slice(1), half: "am" }, "24") ? { ...START, text: hash.slice(1) } : undefined);

/** Reads a line for the list: military time becomes standard, and the other way round. */
function swapLine(line: string) {
  const standard = /[ap]\.?\s*m?\.?$|noon|midnight/i.test(line.trim());
  const read = readTime({ text: line, half: "am" }, standard ? "12" : "24");
  return read && (standard ? writeMilitary(read.minutes) : writeTime(read.minutes));
}

/** Military and standard time, both ways. The box that was typed in leads, the other one follows. */
export function MilitaryTime({ aside }: { aside: React.ReactNode }) {
  const shared = fromHash(useHash());
  const [own, setOwn] = useState<State>();
  const [swapped, setSwapped] = useState(false);
  const now = useNow(60_000);
  const { box, text, half } = own ?? shared ?? START;
  const military = box === "military";
  const read = readTime({ text, half }, military ? "24" : "12");
  const minutes = read?.minutes;
  const problem = text.trim() && !read ? (military ? "Type a time from 0000 to 2400." : "Type a time from 1:00 to 12:59.") : undefined;
  const use = (next: number) => setOwn({ box: "military", text: writeMilitary(next), half });

  const clock = now === undefined ? undefined : new Date(now);
  const current = clock && clock.getHours() * 60 + clock.getMinutes();
  /** Minutes that have to be added to this device's time to get to UTC. */
  const offset = clock?.getTimezoneOffset();
  const zulu = minutes === undefined || offset === undefined ? undefined : minutes + offset;

  const boxes = [
    <UnitBox
      key="military"
      name="Military time"
      dot="bg-amber"
      copyLabel="Copy military time"
      parts={[{ unit: "", value: military ? text : minutes === undefined ? "" : writeMilitary(minutes), onChange: (next) => setOwn({ box: "military", text: next, half }) }]}
      problem={military ? problem : undefined}
      onBlur={() => military && minutes !== undefined && setOwn({ box, text: writeMilitary(minutes), half })}
      copyText={minutes === undefined ? undefined : writeMilitary(minutes)}
      note={minutes === undefined ? (swapped ? "The answer appears here" : "For example 1830 or 18:30") : `“${sayMilitary(minutes)} hours”`}
      result={swapped}
    />,
    <UnitBox
      key="standard"
      name="Standard time"
      dot="bg-primary"
      copyLabel="Copy standard time"
      parts={[{ unit: "", value: military ? (minutes === undefined ? "" : clockDigits(minutes, "12")) : text, onChange: (next) => setOwn({ box: "standard", text: next, half: read?.half ?? half }) }]}
      problem={military ? undefined : problem}
      onBlur={() => !military && read && setOwn({ box, text: clockDigits(read.minutes, "12"), half: read.half })}
      copyText={minutes === undefined ? undefined : writeTime(minutes)}
      note={minutes === undefined ? (swapped ? "For example 6:30, then AM or PM" : "The answer appears here") : minutes === 0 ? "Midnight, the start of the day" : minutes === DAY / 2 ? "Noon" : minutes < DAY / 2 ? "Morning" : "Afternoon or evening"}
      after={
        <HalfSwitch
          large
          label="Standard time"
          value={military ? { text: minutes === undefined ? "" : clockDigits(minutes, "12"), half: read?.half ?? half } : { text, half }}
          onChange={(next) => setOwn({ box: "standard", ...next })}
        />
      }
      result={!swapped}
    />,
  ];

  return (
    <div className={layout.page}>
      <div data-converter className={layout.card}>
        <div className={layout.boxes}>
          {boxes[swapped ? 1 : 0]}
          <SwapButton name="Swap the boxes" onClick={() => setSwapped(!swapped)} />
          {boxes[swapped ? 0 : 1]}
        </div>
        <Everyday
          title="Everyday times"
          items={[
            { name: "Now", at: current ?? -1, label: current === undefined ? "" : writeTime(current) },
            { name: "Midnight", at: 0, label: "0000" },
            { name: "Morning", at: 360, label: "0600" },
            { name: "Noon", at: 720, label: "1200" },
            { name: "Evening", at: 1080, label: "1800" },
          ]}
          chosen={(item) => minutes === item.at}
          onPick={(item) => item.at >= 0 && use(item.at)}
          onReset={
            text || swapped
              ? () => {
                  setOwn(START);
                  setSwapped(false);
                }
              : undefined
          }
        />
      </div>

      <div className="lg:row-span-2">
        <div className="rounded-panel border border-input bg-card p-5">
          <Setting title="How it is worked out">
            <WorkingOut minutes={minutes} toStandard={military} />
          </Setting>
          <Setting title="Say it">
            <p className="text-h4 font-semibold">{minutes === undefined ? "–" : `${sayMilitary(minutes)[0].toUpperCase()}${sayMilitary(minutes).slice(1)} hours`}</p>
            <p className="mt-1 text-sm text-muted-foreground">No colon, no AM or PM, and always four digits.</p>
          </Setting>
          <Setting title="In Zulu time">
            <dl className="-my-3">
              <Row name="Your time in UTC" value={zulu === undefined ? "–" : `${writeMilitary(zulu)}Z${zulu < 0 ? ", the day before" : zulu >= DAY ? ", the next day" : ""}`} />
              <Row name="This device" value={offset === undefined ? "–" : `UTC${offset > 0 ? "−" : "+"}${clockDigits(Math.abs(offset), "24").replace(/^0/, "").replace(":00", "")}`} />
            </dl>
          </Setting>
          <Setting title="Send this time">
            <CopyLink thing="time" hash={minutes === undefined ? undefined : `#${writeMilitary(minutes)}`} />
          </Setting>
        </div>
        <div className="mt-5 max-lg:hidden">{aside}</div>
      </div>

      <div className="grid gap-5 xl:gap-6">
        <QuickTable thing="time" name="Military time" write={writeMilitary} lists={lists} chosen={minutes} onPick={use} className="sm:w-76" />
        <ColumnConverter
          idle="Up to 2,000 times."
          from="Your times"
          to="Converted"
          hint="One time on each line. Military time becomes AM or PM, and the other way round."
          placeholder={"1830\n0615\n9:45 PM"}
          thing="a time"
          read={(line) => {
            const text = swapLine(line);
            return text ? { text } : { wrong: Boolean(line.trim()) };
          }}
          sumUp={(lines) => `${lines.length.toLocaleString("en-US")} ${lines.length === 1 ? "time" : "times"} converted.`}
        />
      </div>
      <div className="lg:hidden">{aside}</div>
    </div>
  );
}

const quiet = (text: string) => <span className="font-normal text-muted-foreground">{text}</span>;

function WorkingOut({ minutes, toStandard }: { minutes?: number; toStandard: boolean }) {
  if (minutes === undefined) {
    return (
      <Sum>
        <p className="font-normal text-muted-foreground">Type a time to see the sum.</p>
      </Sum>
    );
  }
  const military = writeMilitary(minutes);
  const standard = writeTime(minutes);
  const digits = clockDigits(minutes, "12");
  const hour = Math.floor(minutes / 60);
  const change = hour === 0 ? "+ 12 hours" : hour > 12 ? "− 12 hours" : "";
  const back = hour === 0 ? "− 12 hours" : hour > 12 ? "+ 12 hours" : "";
  const why = hour === 0 ? "The hour after midnight is 12 AM, and 00 on the 24-hour clock." : hour === 12 ? "The hour after noon is 12 on both clocks." : hour < 12 ? "Before noon both clocks show the same hour." : "From 1 PM on, the two clocks are 12 hours apart.";
  return (
    <>
      <Sum>
        <p>
          {toStandard ? (
            <>
              {military.slice(0, 2)}:{military.slice(2)} {change && quiet(change)} {quiet("=")} {standard}
            </>
          ) : (
            <>
              {digits} {back && quiet(back)} {quiet("=")} {military}
            </>
          )}
        </p>
      </Sum>
      <p className="mt-3 rounded-control bg-amber/15 px-3.5 py-3 text-sm leading-5.5 text-muted-foreground">{why}</p>
    </>
  );
}
