import { readAmount } from "@/lib/money/format";

/** Grades as they are counted in the United States. */

export type Level = "regular" | "honors" | "ap";
export type School = "college" | "high";
export type Top = "4.0" | "4.3";

/** Each letter with its points, and the percent it begins at. The steps are the usual ones, as the College Board lists them. */
const letters: readonly (readonly [letter: string, points: number, from: number])[] = [
  ["A+", 4, 97],
  ["A", 4, 93],
  ["A-", 3.7, 90],
  ["B+", 3.3, 87],
  ["B", 3, 83],
  ["B-", 2.7, 80],
  ["C+", 2.3, 77],
  ["C", 2, 73],
  ["C-", 1.7, 70],
  ["D+", 1.3, 67],
  ["D", 1, 65],
  ["D-", 0.7, Infinity],
  ["F", 0, 0],
];
export const gradeNames = letters.map(([letter]) => letter);
/** Passed, but without points. It changes the credits and not the GPA. */
export const PASS = "P";

export const levels: readonly { value: Level; name: string; bonus: number }[] = [
  { value: "regular", name: "Regular", bonus: 0 },
  { value: "honors", name: "Honors", bonus: 0.5 },
  { value: "ap", name: "AP or IB", bonus: 1 },
];

export interface Course {
  id: number;
  name: string;
  /** A letter, or a percent such as "91". Empty while nothing is chosen. */
  grade: string;
  credits: string;
  level: Level;
}

export interface Term {
  id: number;
  courses: readonly Course[];
}

export interface Report {
  school: School;
  percent: boolean;
  top: Top;
  /** What was earned before, for people who do not want to type it all again. */
  before: { gpa: string; credits: string };
  goal: { gpa: string; credits: string };
  terms: readonly Term[];
}

const courseFor = (id: number, school: School): Course => ({ id, name: "", grade: "", credits: school === "college" ? "3" : "1", level: "regular" });
const largest = (report: Pick<Report, "terms">) => Math.max(0, ...report.terms.flatMap((term) => [term.id, ...term.courses.map((course) => course.id)]));

export function newTerm(report: Pick<Report, "terms" | "school">, courses = 4): Term {
  const id = largest(report) + 1;
  return { id, courses: Array.from({ length: courses }, (_, index) => courseFor(id + 1 + index, report.school)) };
}
export const newCourse = (report: Report) => courseFor(largest(report) + 1, report.school);

export const blankReport: Report = { school: "college", percent: false, top: "4.0", before: { gpa: "", credits: "" }, goal: { gpa: "", credits: "" }, terms: [newTerm({ terms: [], school: "college" })] };

/** "91%" is an A-. */
export function letterFor(percent: number) {
  return letters.find(([, , from]) => percent >= from)?.[0];
}

/** What stands for a letter when someone changes from letters to percent. */
const middles: Record<string, string> = { "A+": "98", A: "95", "A-": "91", "B+": "88", B: "85", "B-": "81", "C+": "78", C: "75", "C-": "71", "D+": "68", D: "66", "D-": "65", F: "50", P: "P" };

export const changeGrades = (report: Report, percent: boolean): Report => ({
  ...report,
  percent,
  terms: report.terms.map((term) => ({
    ...term,
    courses: term.courses.map((course) => ({ ...course, grade: percent ? (middles[course.grade] ?? "") : course.grade === PASS ? PASS : (readGrade(course.grade, true).letter ?? "") })),
  })),
});

export function readGrade(text: string, percent: boolean): { letter?: string; problem?: string } {
  const own = text.trim();
  if (!own) return {};
  if (own.toUpperCase() === PASS) return { letter: PASS };
  if (!percent) return gradeNames.includes(own) ? { letter: own } : {};
  const value = readAmount(own.replace("%", ""));
  // Half a percent can be missing between two letters, so 92.6 counts as 93, as most schools do it.
  return value === undefined || value < 0 || value > 120 ? { problem: "0 to 100" } : { letter: letterFor(Math.round(value)) };
}

export function pointsOf(letter: string, level: Level, top: Top) {
  const points = letter === "A+" && top === "4.3" ? 4.3 : (letters.find(([own]) => own === letter)?.[1] ?? 0);
  // A course that was failed gets nothing extra.
  return points ? points + levels.find(({ value }) => value === level)!.bonus : 0;
}

export function readCredits(text: string): { value?: number; problem?: string } {
  if (!text.trim()) return {};
  const value = readAmount(text);
  return value === undefined || value < 0 || value > 60 ? { problem: "0 to 60" } : { value };
}

/** A course that counts. */
export interface Counted {
  id: number;
  term: number;
  name: string;
  letter: string;
  credits: number;
  /** With the extra points of its level. */
  points: number;
  plain: number;
}

export interface Sum {
  credits: number;
  /** Points times credits. */
  earned: number;
  plain: number;
  gpa?: number;
  plainGpa?: number;
}

/** 3.455 must not become 3.45 because of the way a computer keeps fractions. */
export const round2 = (value: number) => Math.round(value * 100 + 1e-7) / 100;
export const writeGpa = (value: number | undefined) => (value === undefined ? "–" : round2(value).toFixed(2));
export const writeCredits = (value: number) => value.toLocaleString("en-US", { maximumFractionDigits: 2 });

function sumOf(courses: readonly Pick<Counted, "credits" | "points" | "plain">[]): Sum {
  const add = (pick: (course: Pick<Counted, "credits" | "points" | "plain">) => number) => courses.reduce((total, course) => total + pick(course), 0);
  const credits = add((course) => course.credits);
  const earned = add((course) => course.credits * course.points);
  const plain = add((course) => course.credits * course.plain);
  return { credits, earned, plain, gpa: credits ? earned / credits : undefined, plainGpa: credits ? plain / credits : undefined };
}

export function countReport(report: Report) {
  const weighted = report.school === "high";
  let passed = 0;
  const terms = report.terms.map((term, index) => {
    const courses = term.courses.flatMap((course): Counted[] => {
      const { letter } = readGrade(course.grade, report.percent);
      const credits = readCredits(course.credits).value;
      if (!letter || !credits) return [];
      if (letter === PASS) {
        passed += credits;
        return [];
      }
      const plain = pointsOf(letter, "regular", report.top);
      return [{ id: course.id, term: index, name: course.name.trim(), letter, credits, plain, points: weighted ? pointsOf(letter, course.level, report.top) : plain }];
    });
    return { id: term.id, courses, sum: sumOf(courses) };
  });
  const courses = terms.flatMap((term) => term.courses);
  const gpa = readAmount(report.before.gpa);
  const credits = readAmount(report.before.credits);
  const most = weighted ? 5.3 : 4.3;
  const before = gpa !== undefined && gpa >= 0 && gpa <= most && credits !== undefined && credits > 0 && credits <= 400 ? { gpa, credits } : undefined;
  const all = sumOf([...courses, ...(before ? [{ credits: before.credits, points: before.gpa, plain: before.gpa }] : [])]);
  return { terms, courses, before, all, passed, extra: courses.some((course) => course.points !== course.plain) };
}

/** What has to come next to reach a GPA. */
export function plan(now: Sum, goal: number, credits: number, top: number) {
  const needed = (goal * (now.credits + credits) - now.earned) / credits;
  const best = (now.earned + top * credits) / (now.credits + credits);
  /** How many credits with the best grade it takes. There are none when the goal is the best grade itself. */
  const enough = goal < top ? Math.max(0, Math.ceil((goal * now.credits - now.earned) / (top - goal) - 1e-9)) : undefined;
  return { needed, best, enough, possible: needed <= top + 1e-9, done: needed <= 0 };
}

/** The lowest letter that is worth this much. */
export function letterWorth(points: number, top: Top) {
  return [...letters].reverse().find(([letter]) => pointsOf(letter, "regular", top) >= points - 1e-9)?.[0];
}

export const exampleReport = (report: Report): Report => {
  const college = [["Psychology 101", "A", "3"], ["Calculus I", "B+", "4"], ["Chemistry", "B", "4"], ["Chemistry lab", "A-", "1"], ["English", "A-", "3"]] as const;
  const high = [["English", "A-", "honors"], ["Algebra II", "B+", "regular"], ["US History", "A", "ap"], ["Biology", "B+", "honors"], ["Spanish", "A", "regular"], ["Art", "A+", "regular"]] as const;
  const rows = report.school === "college" ? college.map(([name, grade, credits]) => ({ name, grade, credits, level: "regular" as Level })) : high.map(([name, grade, level]) => ({ name, grade, credits: "1", level: level as Level }));
  return { ...report, terms: [{ id: 1, courses: rows.map((row, index) => ({ ...row, id: index + 2, grade: report.percent ? middles[row.grade] : row.grade })) }] };
};

/** A text to paste into a message or a document. */
export function writeReport(report: Report) {
  const { terms, all, extra, before } = countReport(report);
  const lines = terms.flatMap((term, index) =>
    term.courses.length ? [`Semester ${index + 1}: ${writeGpa(term.sum.gpa)}`, ...term.courses.map((course) => `- ${course.name || "Course"}: ${course.letter}, ${writeCredits(course.credits)} ${course.credits === 1 ? "credit" : "credits"}`), ""] : [],
  );
  return [...lines, ...(before ? [`Before: ${writeGpa(before.gpa)} with ${writeCredits(before.credits)} credits`] : []), extra ? `GPA: ${writeGpa(all.gpa)} weighted, ${writeGpa(all.plainGpa)} unweighted` : `GPA: ${writeGpa(all.gpa)}`].join("\n");
}

const isText = (value: unknown): value is string => typeof value === "string" && value.length < 80;
const pair = (value: unknown) => {
  const { gpa, credits } = (value ?? {}) as Record<string, unknown>;
  return { gpa: isText(gpa) ? gpa : "", credits: isText(credits) ? credits : "" };
};

/** What was kept in the browser. Anything that does not look right is left out. */
export function readReport(text: string | null): Report {
  if (!text) return blankReport;
  try {
    const kept = JSON.parse(text) as Partial<Record<keyof Report, unknown>>;
    let id = 0;
    const terms = (Array.isArray(kept.terms) ? kept.terms : []).slice(0, 16).map((term: { courses?: unknown }): Term => ({
      id: ++id,
      courses: (Array.isArray(term?.courses) ? term.courses : []).slice(0, 20).map((course: Record<string, unknown>): Course => ({
        id: ++id,
        name: isText(course?.name) ? course.name : "",
        grade: isText(course?.grade) ? course.grade : "",
        credits: isText(course?.credits) ? course.credits : "",
        level: levels.find(({ value }) => value === course?.level)?.value ?? "regular",
      })),
    }));
    return { school: kept.school === "high" ? "high" : "college", percent: kept.percent === true, top: kept.top === "4.3" ? "4.3" : "4.0", before: pair(kept.before), goal: pair(kept.goal), terms: terms.length ? terms : blankReport.terms };
  } catch {
    return blankReport;
  }
}
