import type { Explainer, Strip } from "@/data/types";
import { cn } from "@/lib/utils";

/** Keeps "25 °C" and "170 cm" on one line. */
const glue = (text: string) => text.replace(/(\d) (?=(?:°|mm|cm|in|kg|lb|oz|ft)\b|°)/g, "$1\u00a0");

/** The sum behind a converter: the formula, examples, one worked case with a drawing, and both units. */
export function Explain({ explain }: { explain: Explainer }) {
  const { title, lead, formulas, second = "The other way round", examples, method, units } = explain;
  return (
    <section aria-labelledby="explain-title" className="border-t py-(--layout-section)">
      <div className="shell">
        <h2 id="explain-title" className="section-title text-center">
          {title}
        </h2>
        <p className="mx-auto mt-3 max-w-190 text-center text-pretty text-muted-foreground md:text-lead">{glue(lead)}</p>

        <div className="mt-8 grid gap-5 lg:mt-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] xl:gap-6">
          <div className="flex flex-col rounded-panel bg-brand-tint">
            {formulas.map((formula, index) => (
              <div key={formula.by} className={cn("flex flex-1 flex-col justify-center px-5 py-6 md:px-8", index > 0 && "border-t border-brand-line/20")}>
                {index > 0 && <h3 className="mb-3 text-sm font-medium text-muted-foreground">{second}</h3>}
                <p className={cn("flex flex-wrap items-center gap-x-3 gap-y-2.5 font-semibold tabular-nums", index ? "text-h4" : "text-h3 md:text-[1.75rem] md:leading-9")}>
                  <span className={cn("rounded-control bg-card", index ? "px-3 py-1.5" : "px-4 py-2.5")}>{formula.from}</span>
                  <span className="whitespace-nowrap text-brand-text">{formula.by}</span>
                  <span className="flex items-center gap-3">
                    <span className="font-normal text-tertiary">=</span>
                    <span className={cn("rounded-control bg-amber text-on-amber", index ? "px-3 py-1.5" : "px-4 py-2.5")}>{formula.to}</span>
                  </span>
                </p>
              </div>
            ))}
          </div>
          <div className="rounded-panel border border-input px-5 pt-5 pb-2 md:px-6">
            <h3 className="text-h4 font-semibold">Examples</h3>
            <dl className="mt-2 tabular-nums">
              {examples.map((example) => (
                <div key={example.from} className="flex min-h-13 flex-wrap items-center gap-x-4 border-b py-2 last:border-b-0">
                  <dt className="min-w-18 font-semibold">{example.from}</dt>
                  <dd className="text-sm text-muted-foreground">{example.sum}</dd>
                  <dd className="ml-auto text-h4 font-semibold text-brand-text">{example.to}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="mt-5 rounded-panel border border-input p-5 md:p-8 xl:mt-6">
          <h3 className="text-h3 font-semibold">{method.title}</h3>
          <p className="mt-1.5 max-w-190 text-pretty text-muted-foreground">{glue(method.lead)}</p>
          <ol className="mt-6 grid gap-x-8 gap-y-6 md:grid-cols-3">
            {method.steps.map((step, index) => (
              <li key={step.title} className="flex flex-col border-t-2 border-brand-line pt-4">
                <h4 className="text-h4 font-semibold">
                  <span className="text-brand-text">{index + 1}.</span> {step.title}
                </h4>
                <p className="mt-1 mb-3 text-pretty text-muted-foreground">{glue(step.body)}</p>
                <p className="mt-auto rounded-control bg-amber/15 px-3.5 py-2.5 font-semibold tabular-nums">{glue(step.sum)}</p>
              </li>
            ))}
          </ol>
          {method.strips && (
            <div className="mt-7 grid gap-5">
              {method.strips.map((strip) => (
                <Bar key={strip.label} {...strip} />
              ))}
            </div>
          )}
        </div>

        {units && (
          <div className="mt-5 grid gap-5 md:grid-cols-2 xl:mt-6 xl:gap-6">
            {units.map((unit) => (
              <div key={unit.name} className="flex flex-col rounded-panel border border-input p-5 md:p-6">
                <h3 className="flex items-center gap-3 text-h3 font-semibold">
                  <span aria-hidden className="grid h-10 min-w-10 place-items-center rounded-control bg-brand-soft px-2.5 text-h4 text-brand-text">
                    {unit.sign}
                  </span>
                  {unit.name}
                </h3>
                <p className="mt-3 text-pretty text-muted-foreground">{unit.body}</p>
                <dl className="mt-3 mb-4 tabular-nums">
                  {unit.facts.map(([name, value]) => (
                    <div key={value} className="flex min-h-11 items-center justify-between gap-4 border-b py-2">
                      <dt>{name}</dt>
                      <dd className="text-right font-semibold">{value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-auto text-sm text-muted-foreground">{glue(unit.picture)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/** Marks for halves are longer than the ones for quarters, as on a ruler in inches. */
function markLength(index: number, parts: number) {
  if (parts !== 64 && parts !== 16) return 14;
  let size = 0;
  for (let step = parts / 2; index % step; step /= 2) size++;
  return [26, 21, 16, 11, 8, 5][parts === 64 ? size : size + 1];
}

function Bar({ start, end, parts, filled = parts, label }: Strip) {
  const share = (filled / parts) * 100;
  const part = share < 100;
  return (
    <div role="img" aria-label={`${label}, between ${start} and ${end}`} className="text-sm tabular-nums">
      <div className="relative h-12 overflow-hidden rounded-control border border-input bg-subtle">
        <div className={cn("absolute inset-y-0 left-0 bg-amber/45", part && "border-r-2 border-brand")} style={{ width: `${share}%` }} />
        <svg viewBox="0 0 1000 48" preserveAspectRatio="none" className="absolute inset-0 size-full text-foreground/55">
          <path d={Array.from({ length: parts - 1 }, (_, index) => `M${(((index + 1) / parts) * 1000).toFixed(2)} 0v${markLength(index + 1, parts)}`).join("")} fill="none" stroke="currentColor" vectorEffect="non-scaling-stroke" />
        </svg>
        {!part && <p className="absolute inset-0 grid place-items-end justify-center pb-2 font-semibold">{label}</p>}
      </div>
      <div className="relative mt-1.5 flex h-5 justify-between leading-5 text-muted-foreground">
        <span>{start}</span>
        {part && (
          <span className="absolute -translate-x-1/2 font-semibold whitespace-nowrap text-foreground" style={{ left: `${share}%` }}>
            {label}
          </span>
        )}
        <span>{end}</span>
      </div>
    </div>
  );
}
