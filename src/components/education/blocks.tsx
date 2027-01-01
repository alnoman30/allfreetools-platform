import type { Counted } from "@/lib/education/gpa";
import { writeCredits, writeGpa } from "@/lib/education/gpa";
import { cn } from "@/lib/utils";

/**
 * Each course is a block: as wide as its credits and as high as its grade. The GPA is the
 * height they would all have if the sand in them were made level.
 */
export function Blocks({ courses, gpa, before, most }: { courses: readonly Counted[]; gpa?: number; before?: { gpa: number; credits: number }; /** The top of the scale. */ most: number }) {
  const all = courses.reduce((sum, course) => sum + course.credits, before?.credits ?? 0);
  const high = (points: number) => `${Math.min(100, (points / most) * 100)}%`;
  const lines = [4, 3, 2, 1];
  return (
    <div className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-x-2.5">
      <div aria-hidden className="relative text-right text-sm text-tertiary tabular-nums">
        {[...lines, 0].map((line) => (
          <span key={line} className="absolute right-0 translate-y-1/2" style={{ bottom: high(line) }}>
            {line}
          </span>
        ))}
      </div>
      <div role="img" aria-label={gpa === undefined ? "No grades yet" : `${courses.length} courses as blocks, and a line at ${writeGpa(gpa)}`} className="relative h-52 border-b border-input md:h-64">
        {lines.map((line) => (
          <span key={line} className="absolute inset-x-0 border-t border-brand-line/15" style={{ bottom: high(line) }} />
        ))}
        {all > 0 && (
          <div className="absolute inset-0 flex items-end">
            {before && (
              <span title={`Before: ${writeGpa(before.gpa)}, ${writeCredits(before.credits)} credits`} className="relative mr-0.5 min-w-6 overflow-hidden rounded-t-[4px] bg-[repeating-linear-gradient(135deg,color-mix(in_oklab,var(--tone)_14%,white)_0_6px,color-mix(in_oklab,var(--tone)_26%,white)_6px_12px)] transition-[height,flex-grow] duration-350 ease-lift" style={{ height: high(before.gpa), flex: `${Math.max(before.credits, all * 0.08)} 1 0%` }}>
                <span className="absolute inset-x-0 bottom-1.5 text-center text-sm font-medium text-brand-text max-sm:sr-only">Before</span>
              </span>
            )}
            {courses.map((course, index) => {
              const nextTerm = index > 0 && courses[index - 1].term !== course.term;
              return (
                <span
                  key={course.id}
                  title={`${course.name || "Course"}: ${course.letter}, ${writeCredits(course.credits)} ${course.credits === 1 ? "credit" : "credits"}`}
                  className={cn("grow-up @container relative min-w-1 rounded-t-[4px] border-x border-card transition-[height,flex-grow] duration-350 ease-lift", nextTerm && "ml-2.5", course.points ? "bg-[color-mix(in_oklab,var(--tone)_38%,white)]" : "")}
                  style={{ height: high(course.points), flex: `${course.credits} 1 0%` }}
                >
                  <span className={cn("absolute inset-x-0 bottom-1.5 text-center text-sm font-semibold @max-[1.25rem]:hidden", course.points ? "text-[color-mix(in_oklab,var(--tone)_45%,black)]" : "text-error", courses.length > 16 ? "sr-only" : courses.length > 8 && "max-md:sr-only")}>{course.letter}</span>
                </span>
              );
            })}
          </div>
        )}
        {!all && <p className="absolute inset-0 grid place-items-center px-6 text-center text-balance text-muted-foreground">Each course becomes a block here: as wide as its credits and as high as its grade.</p>}
        {gpa !== undefined && (
          <div className="absolute inset-x-0 border-t-[3px] border-amber transition-[bottom] duration-500 ease-lift" style={{ bottom: `calc(${high(gpa)} - 1.5px)` }}>
            <span className="absolute right-0 -translate-y-1/2 rounded-chip bg-amber px-2 text-sm leading-6 font-semibold text-on-amber tabular-nums">{writeGpa(gpa)}</span>
          </div>
        )}
      </div>
    </div>
  );
}
