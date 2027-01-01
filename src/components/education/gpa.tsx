"use client";

import { useId, useMemo } from "react";
import { Plus, Trash2, X } from "lucide-react";

import { Blocks } from "@/components/education/blocks";
import { Segmented, Setting } from "@/components/image/fields";
import { Callout, Field, Panel } from "@/components/money/parts";
import { ResetButton } from "@/components/time/parts";
import { NativeSelect } from "@/components/ui/native-select";
import { CopyButton, layout, Row } from "@/components/units/parts";
import {
  changeGrades,
  countReport,
  exampleReport,
  gradeNames,
  letterWorth,
  levels,
  newCourse,
  newTerm,
  PASS,
  plan,
  pointsOf,
  readCredits,
  readGrade,
  readReport,
  writeCredits,
  writeGpa,
  writeReport,
  type Course,
  type Level,
  type Report,
  type School,
  type Term,
  type Top,
} from "@/lib/education/gpa";
import { check } from "@/lib/money/format";
import { useSaved } from "@/lib/use-saved";
import { cn } from "@/lib/utils";

const MOST_COURSES = 20;
const MOST_TERMS = 16;
const small = "h-11 w-full min-w-0 rounded-control border border-input bg-background px-3 font-medium transition-colors duration-120 placeholder:font-normal placeholder:text-tertiary/70 hover:border-brand-line aria-invalid:border-error";

/** Grades and credits in, the average out. What people type stays in their browser. */
export function GpaCalculator() {
  const [saved, save] = useSaved("allfreetools.gpa");
  const report = useMemo(() => readReport(saved), [saved]);
  const set = (change: Partial<Report>) => save(JSON.stringify({ ...report, ...change }));
  const setTerm = (id: number, courses: readonly Course[]) => set({ terms: report.terms.map((term) => (term.id === id ? { ...term, courses } : term)) });

  const count = useMemo(() => countReport(report), [report]);
  const { all, courses, before, extra, passed } = count;
  const high = report.school === "high";
  const best = Number(report.top) + (high ? 1 : 0);
  const most = extra || (high && before && before.gpa > 4) ? 5 : Number(report.top) > 4 ? 4.3 : 4;
  const gpaNow = check(report.before.gpa, { min: 0, max: best, hint: `0 to ${best}` });
  const creditsNow = check(report.before.credits, { min: 0, max: 400, hint: "0 to 400" });

  return (
    <div className={layout.page}>
      <div className={layout.card}>
        <div className="grid items-center gap-6 rounded-panel bg-brand-tint p-4 md:p-6 lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-8">
          <div>
            <div className="-mt-2 flex items-center justify-between">
              <p className="text-sm font-medium text-muted-foreground">{extra ? "Weighted GPA" : "Your GPA"}</p>
              <CopyButton text={all.gpa === undefined ? undefined : writeReport(report)} label="Copy the whole list" />
            </div>
            <p aria-live="polite" className={cn("mt-1 h-18 text-[clamp(3.5rem,9vw,4.75rem)] leading-18 font-semibold tracking-[-0.045em] tabular-nums", all.gpa === undefined && "text-[2.5rem] leading-18 text-tertiary")}>
              {writeGpa(all.gpa)}
            </p>
            <dl className="mt-4">
              {high && <Row name="Unweighted" value={writeGpa(all.plainGpa)} />}
              <Row name="Credits that count" value={all.credits ? writeCredits(all.credits) : "–"} />
              {passed > 0 ? <Row name="Passed without a grade" value={writeCredits(passed)} /> : !high && <Row name="Grade points" value={all.credits ? writeCredits(all.earned) : "–"} />}
            </dl>
          </div>
          <Blocks courses={courses} gpa={all.gpa} before={before} most={most} />
        </div>

        {report.terms.map((term, index) => (
          <TermTable
            key={term.id}
            term={term}
            name={`Semester ${index + 1}`}
            report={report}
            gpa={count.terms[index].sum.gpa}
            onChange={(next) => setTerm(term.id, next)}
            onAdd={() => setTerm(term.id, [...term.courses, newCourse(report)])}
            onRemove={report.terms.length > 1 ? () => set({ terms: report.terms.filter((other) => other !== term) }) : undefined}
          />
        ))}
        <div className="mt-5 flex flex-wrap items-center gap-2 border-t pt-4">
          <button type="button" disabled={report.terms.length >= MOST_TERMS} onClick={() => set({ terms: [...report.terms, newTerm(report)] })} className="flex h-11 items-center gap-2 rounded-control border border-input px-4 text-sm font-medium transition-colors duration-120 hover:border-brand-line hover:bg-brand-tint disabled:text-tertiary">
            <Plus aria-hidden className="size-4.5 text-brand-text" strokeWidth={2} />
            Add a semester
          </button>
          {!courses.length && (
            <button type="button" onClick={() => set(exampleReport(report))} className="h-11 rounded-control px-3 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint">
              Try an example
            </button>
          )}
          <div className="-mr-3 ml-auto">
            <ResetButton disabled={!saved} onClick={() => save(null)}>
              Clear all
            </ResetButton>
          </div>
        </div>
      </div>

      <div className="rounded-panel border border-input bg-card p-5">
        <Setting title="Your school" hint={high ? "Honors adds half a point and AP or IB a full one." : undefined}>
          <Segmented<School> label="Your school" value={report.school} onChange={(school) => set({ school })} options={[{ value: "college", label: "College" }, { value: "high", label: "High school" }]} />
        </Setting>
        <Setting title="Grades as">
          <Segmented label="Grades as" value={report.percent ? "percent" : "letters"} onChange={(next) => save(JSON.stringify(changeGrades(report, next === "percent")))} options={[{ value: "letters", label: "Letters" }, { value: "percent", label: "Percent" }]} />
        </Setting>
        <Setting title="An A+ is worth" hint="Most schools count it like an A.">
          <Segmented<Top> label="An A+ is worth" value={report.top} onChange={(top) => set({ top })} options={[{ value: "4.0", label: "4.0" }, { value: "4.3", label: "4.3" }]} />
        </Setting>
        <Setting title="From earlier semesters">
          <div className="grid grid-cols-2 gap-3">
            <Field small label="GPA so far" placeholder="3.20" value={report.before.gpa} onChange={(gpa) => set({ before: { ...report.before, gpa } })} problem={gpaNow.problem} />
            <Field small label="Credits so far" placeholder="45" value={report.before.credits} onChange={(credits) => set({ before: { ...report.before, credits } })} problem={creditsNow.problem} />
          </div>
        </Setting>
        <Setting title="Kept for you">
          <p className="text-sm text-muted-foreground">Your grades stay in this browser, so they are here when you come back. Nobody else can see them. “Clear all” removes them.</p>
        </Setting>
      </div>

      <div className="grid min-w-0 gap-5 lg:col-span-2 lg:grid-cols-2 xl:gap-6">
        <Goal report={report} set={set} now={all} best={best} />
        <Panel id="scale" title="What each grade is worth" hint="The usual scale. Your school may use another one, so check with them.">
          <table className="mt-4 w-full text-sm tabular-nums">
            <thead>
              <tr className="text-muted-foreground">
                <th scope="col" className="pb-2 text-left font-medium">Grade</th>
                <th scope="col" className="pb-2 text-left font-medium">Percent</th>
                <th scope="col" className="pb-2 text-right font-medium">Points</th>
                {high && <th scope="col" className="pb-2 text-right font-medium">Honors</th>}
                {high && <th scope="col" className="pb-2 text-right font-medium">AP, IB</th>}
              </tr>
            </thead>
            <tbody>
              {scale.map(([letter, percent]) => (
                <tr key={letter} className="h-8.5 border-t">
                  <th scope="row" className="text-left font-semibold">{letter}</th>
                  <td className="text-muted-foreground">{percent}</td>
                  <td className="text-right font-medium">{pointsOf(letter, "regular", report.top).toFixed(1)}</td>
                  {high && <td className="text-right font-medium">{pointsOf(letter, "honors", report.top).toFixed(1)}</td>}
                  {high && <td className="text-right font-medium">{pointsOf(letter, "ap", report.top).toFixed(1)}</td>}
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      </div>
    </div>
  );
}

const scale = [
  ["A+", "97 to 100"],
  ["A", "93 to 96"],
  ["A-", "90 to 92"],
  ["B+", "87 to 89"],
  ["B", "83 to 86"],
  ["B-", "80 to 82"],
  ["C+", "77 to 79"],
  ["C", "73 to 76"],
  ["C-", "70 to 72"],
  ["D+", "67 to 69"],
  ["D", "65 to 66"],
  ["F", "below 65"],
] as const;

function TermTable({ term, name, report, gpa, onChange, onAdd, onRemove }: { term: Term; name: string; report: Report; gpa?: number; onChange: (courses: readonly Course[]) => void; onAdd: () => void; onRemove?: () => void }) {
  const id = useId();
  const high = report.school === "high";
  const columns = high ? "sm:grid-cols-[minmax(0,1fr)_7rem_5.5rem_8rem_2.75rem]" : "sm:grid-cols-[minmax(0,1fr)_8rem_7rem_2.75rem]";
  const change = (course: Course, next: Partial<Course>) => onChange(term.courses.map((other) => (other === course ? { ...course, ...next } : other)));
  return (
    <section aria-labelledby={id} className="mt-6">
      <div className="flex min-h-11 items-center gap-3">
        <h2 id={id} className="text-h4 font-semibold">
          {name}
        </h2>
        {gpa !== undefined && report.terms.length > 1 && <span className="rounded-chip bg-brand-tint px-2 text-sm leading-6 font-semibold text-brand-text tabular-nums">{writeGpa(gpa)}</span>}
        {onRemove && (
          <button type="button" onClick={onRemove} className="-mr-2 ml-auto flex h-9 items-center gap-2 rounded-control px-2.5 text-sm font-medium text-muted-foreground transition-colors duration-120 hover:bg-subtle hover:text-foreground">
            <Trash2 aria-hidden className="size-4" strokeWidth={1.75} />
            Remove<span className="sr-only"> {name}</span>
          </button>
        )}
      </div>
      <div aria-hidden className={cn("mt-1 grid gap-2 pb-1.5 text-sm text-muted-foreground max-sm:hidden", columns)}>
        <span>Course</span>
        <span>Grade</span>
        <span>Credits</span>
        {high && <span>Level</span>}
      </div>
      <ul className="grid gap-4 sm:gap-2">
        {term.courses.map((course, index) => {
          const own = course.name.trim() || `Course ${index + 1}`;
          const { letter, problem } = readGrade(course.grade, report.percent);
          return (
            <li key={course.id} className={cn("grid gap-2", high ? "max-sm:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)_minmax(0,0.85fr)_2.75rem]" : "max-sm:grid-cols-[calc(50%-0.25rem)_minmax(0,1fr)_2.75rem]", columns)}>
              <input aria-label={`Name of course ${index + 1}`} placeholder={`Course ${index + 1}`} maxLength={60} autoComplete="off" value={course.name} onChange={(event) => change(course, { name: event.target.value })} className={cn(small, high ? "max-sm:col-span-3" : "max-sm:col-span-2")} />
              {report.percent ? (
                <span className="relative min-w-0">
                  <input aria-label={`Percent in ${own}`} inputMode="decimal" autoComplete="off" maxLength={6} placeholder="Percent" aria-invalid={problem ? true : undefined} title={problem} value={course.grade} onFocus={(event) => event.target.select()} onChange={(event) => change(course, { grade: event.target.value })} className={cn(small, "pr-10 tabular-nums")} />
                  <span className={cn("pointer-events-none absolute inset-y-0 right-3 grid place-items-center text-sm font-semibold", problem ? "text-error" : "text-brand-text")}>{problem ? "?" : letter}</span>
                </span>
              ) : (
                <NativeSelect aria-label={`Grade in ${own}`} value={course.grade} onChange={(event) => change(course, { grade: event.target.value })} className={cn("min-w-0 [&_select]:pl-3 max-sm:[&_select]:pr-7 max-sm:[&_svg]:right-2", !course.grade && "[&_select]:font-normal [&_select]:text-muted-foreground")}>
                  <option value="">Grade</option>
                  {gradeNames.map((grade) => (
                    <option key={grade}>{grade}</option>
                  ))}
                  <option value={PASS}>P, passed</option>
                </NativeSelect>
              )}
              <input aria-label={`Credits of ${own}`} inputMode="decimal" autoComplete="off" maxLength={5} placeholder="Credits" aria-invalid={readCredits(course.credits).problem ? true : undefined} value={course.credits} onFocus={(event) => event.target.select()} onChange={(event) => change(course, { credits: event.target.value })} className={cn(small, "tabular-nums", !high && "max-sm:col-span-2")} />
              {high && (
                <NativeSelect aria-label={`Level of ${own}`} value={course.level} onChange={(event) => change(course, { level: event.target.value as Level })} className="min-w-0 max-sm:col-span-2 [&_select]:pl-3">
                  {levels.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.name}
                    </option>
                  ))}
                </NativeSelect>
              )}
              <button type="button" aria-label={`Remove ${own}`} title="Remove" disabled={term.courses.length < 2} onClick={() => onChange(term.courses.filter((other) => other !== course))} className={cn("grid size-11 place-items-center rounded-control text-muted-foreground transition-colors duration-120 hover:bg-subtle hover:text-foreground disabled:text-tertiary/50 max-sm:row-start-1", high ? "max-sm:col-start-4" : "max-sm:col-start-3")}>
                <X aria-hidden className="size-4.5" />
              </button>
            </li>
          );
        })}
      </ul>
      <button type="button" disabled={term.courses.length >= MOST_COURSES} onClick={onAdd} className="mt-2 -ml-2 flex h-10 items-center gap-2 rounded-control px-2.5 text-sm font-medium text-brand-text transition-colors duration-120 hover:bg-brand-tint disabled:text-tertiary">
        <Plus aria-hidden className="size-4.5" strokeWidth={2} />
        Add a course<span className="sr-only"> to {name}</span>
      </button>
    </section>
  );
}

/** What the next grades have to be to reach a GPA. */
function Goal({ report, set, now, best }: { report: Report; set: (change: Partial<Report>) => void; now: ReturnType<typeof countReport>["all"]; best: number }) {
  const goal = check(report.goal.gpa, { min: 0.1, max: best, hint: `0.1 to ${best}` });
  const credits = check(report.goal.credits, { min: 0.5, max: 300, hint: "1 to 300" });
  const high = report.school === "high";
  const ready = goal.value !== undefined && credits.value !== undefined && now.gpa !== undefined;
  const next = ready ? plan(now, goal.value!, credits.value!, best) : undefined;
  const letter = next && !high && next.possible && !next.done ? letterWorth(next.needed, report.top) : undefined;
  return (
    <Panel id="goal" title="What do you need next?" hint="Type the GPA you want, and how many credits are still to come.">
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Field label="GPA you want" placeholder="3.50" value={report.goal.gpa} onChange={(gpa) => set({ goal: { ...report.goal, gpa } })} problem={goal.problem} />
        <Field label="Credits to come" placeholder={high ? "6" : "30"} value={report.goal.credits} onChange={(value) => set({ goal: { ...report.goal, credits: value } })} problem={credits.problem} />
      </div>
      <div aria-live="polite" className="mt-4 rounded-control bg-brand-tint px-4 py-4 md:px-5">
        <p className="text-sm font-medium text-muted-foreground">Average you need in them</p>
        <p className={cn("text-[2.5rem] leading-12 font-semibold tracking-[-0.03em] tabular-nums", !next && "text-tertiary")}>{!next ? "–" : next.done ? "Any" : next.possible ? writeGpa(Math.ceil(next.needed * 100 - 1e-7) / 100) : "Too high"}</p>
        <p className="min-h-6 text-muted-foreground">{!next ? (now.gpa === undefined ? "Add your grades first." : "From your GPA now, step by step.") : next.done ? "You reach it with any grades." : next.possible ? (letter ? `About ${/^[AF]/.test(letter) ? "an" : "a"} ${letter} on average.` : `The best average you can get is ${best.toFixed(1)}.`) : `The best you can reach with ${writeCredits(credits.value!)} credits is ${writeGpa(next.best)}.`}</p>
      </div>
      {next && !next.possible && next.enough !== undefined && (
        <Callout title="It needs more time">
          With the best grade in every course, it takes {writeCredits(next.enough)} credits to get to {writeGpa(goal.value)}.
        </Callout>
      )}
      {next && next.possible && !next.done && (
        <dl className="mt-3">
          <Row name="Your GPA now" value={`${writeGpa(now.gpa)} with ${writeCredits(now.credits)} credits`} />
          <Row name="With the best grades it gets to" value={writeGpa(next.best)} />
        </dl>
      )}
    </Panel>
  );
}
