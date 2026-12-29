import Link from "next/link";
import { ArrowRight, Check, Minus } from "lucide-react";

import { Icon } from "@/components/tools/icon";
import { ToolLink } from "@/components/tools/tool-link";
import { Button } from "@/components/ui/button";
import { planPoints, planRows, proPrice } from "@/data/plans";
import type { Plan } from "@/data/types";
import { getToolsInPlan } from "@/lib/tools";
import { cn } from "@/lib/utils";

export function FreeOrPro() {
  return (
    <section aria-labelledby="plans-title" className="section-y overflow-x-clip bg-subtle">
      <div className="shell">
        <div className="lg:flex lg:items-end lg:justify-between lg:gap-16">
          <h2 id="plans-title" className="section-title">
            Start with Free. <br />
            Grow into Pro.
          </h2>
          <p className="mt-3 max-w-150 text-muted-foreground lg:max-w-105 lg:pb-1">
            Free covers quick, everyday jobs. Pro fits onto it when files get bigger, or when you have a stack of them to get through.
          </p>
        </div>
        <PlanPair className="mt-8 lg:mt-12" proHref="/pricing/" joins />
      </div>
    </section>
  );
}

/**
 * Free and Pro as two pieces that fit together, like the in-out chips of the tools.
 * `heading` keeps the heading order right: h3 under a section title, h2 under a page title.
 * With `joins`, Pro slides into place while the panel scrolls into view.
 */
export function PlanPair({ className, proHref, heading = "h3", joins }: { className?: string; proHref?: string; heading?: "h2" | "h3"; joins?: boolean }) {
  const openNow = getToolsInPlan("pro").filter((tool) => tool.status === "live");
  return (
    <div className={cn("[--joint:1.75rem] lg:grid lg:grid-cols-[5fr_6fr] lg:[--joint:3.5rem]", className)}>
      <Piece
        heading={heading}
        plan="free"
        title="Free"
        price="$0"
        shown={6}
        action={
          <Button asChild className="h-12 w-full sm:w-auto">
            <Link href="/tools/?plan=free">
              Browse the free tools
              <ArrowRight />
            </Link>
          </Button>
        }
      />
      <Piece
        heading={heading}
        plan="pro"
        title="Pro"
        price={proPrice?.amount ?? "Price at launch"}
        per={proPrice?.per}
        shown={6}
        joins={joins}
        note={openNow.length > 0 && !proPrice ? `For now, everyone can use ${openNow.map((tool) => tool.name).join(" and ")}.` : undefined}
        action={
          <Button asChild variant="amber" className="h-12 w-full sm:w-auto">
            <Link href={proHref ?? "/tools/?plan=pro"}>
              {proHref ? "Compare the plans" : "See the Pro tools"}
              <ArrowRight />
            </Link>
          </Button>
        }
      />
    </div>
  );
}

function Piece({
  heading: Heading,
  plan,
  title,
  price,
  per,
  shown,
  note,
  joins,
  action,
}: {
  heading: "h2" | "h3";
  plan: Plan;
  title: string;
  price: string;
  per?: string;
  /** How many tools are named. The others become a number. */
  shown: number;
  note?: string;
  joins?: boolean;
  action: React.ReactNode;
}) {
  const pro = plan === "pro";
  const tools = getToolsInPlan(plan);
  const first = Math.min(ON_PHONES, shown);
  const quiet = pro ? "text-on-brand-muted" : "text-muted-foreground";
  return (
    <div
      className={cn(
        "relative isolate flex flex-col px-6 pt-8 pb-8 md:px-10 md:pt-10 lg:py-11",
        pro
          ? "on-brand -mt-[calc(var(--joint)-0.5rem)] pt-15 text-primary-foreground md:pt-17 lg:mt-0 lg:-ml-[calc(var(--joint)-0.5rem)] lg:pt-11 lg:pl-[calc(var(--joint)+2.5rem)] xl:pr-12"
          : "pb-15 md:pb-17 lg:pr-[calc(var(--joint)+2rem)] lg:pb-11 xl:pl-12",
        joins && "plan-join",
      )}
    >
      <div
        aria-hidden
        className={cn("absolute inset-0 -z-10", pro ? "plan-out bg-brand max-lg:rounded-b-panel lg:rounded-r-panel" : "plan-in bg-brand-soft max-lg:rounded-t-panel lg:rounded-l-panel")}
      />

      <Heading className="text-h3 font-semibold">{title}</Heading>
      <p className="mt-1 text-h1 font-semibold tabular-nums max-sm:text-[2.25rem]">
        {price}
        {per && <span className={cn("text-h4 font-medium tracking-normal", quiet)}> per {per}</span>}
      </p>

      <p className="mt-7 font-medium">{pro ? "Everything in Free, and:" : "What you get:"}</p>
      <ul className={cn("mt-3 grid gap-x-8 gap-y-3", pro && "xl:grid-cols-2")}>
        {planPoints[plan].map((point) => (
          <li key={point} className="flex items-start gap-3">
            <Check aria-hidden className={cn("mt-0.5 size-5 shrink-0", pro ? "text-amber" : "text-brand-text")} strokeWidth={2.25} />
            <span className={cn("text-pretty", quiet)}>{point}</span>
          </li>
        ))}
      </ul>

      <p className="mt-8 font-medium">{pro ? `${tools.length} tools of its own` : `${tools.length} tools, such as`}</p>
      <ul className="mt-3 flex flex-wrap gap-2">
        {tools.slice(0, shown).map((tool, index) => (
          <li key={tool.slug} className={index >= first ? "max-md:hidden" : undefined}>
            <ToolLink tool={tool} className={cn(pill, pro ? "bg-brand-hover hover:bg-brand-deep" : "bg-card hover:text-brand-text")}>
              <Icon name={tool.icon} className={cn("size-4.5", pro ? "text-on-brand-muted" : "text-brand-text")} />
              {tool.name}
            </ToolLink>
          </li>
        ))}
        {tools.length > shown && (
          <li>
            <Link href={`/tools/?plan=${plan}`} className={cn(pill, "border", pro ? "border-brand-line text-on-brand-muted hover:bg-brand-hover" : "border-brand-line/40 text-brand-text hover:border-brand-line")}>
              <span className="md:hidden">{tools.length - first} more</span>
              <span className="max-md:hidden">{tools.length - shown} more</span>
            </Link>
          </li>
        )}
      </ul>

      <div className="mt-auto pt-9">
        <div className="flex flex-col items-start gap-x-5 gap-y-3 xl:flex-row xl:items-center">
          {action}
          {note && <p className={cn("max-w-76 text-sm text-pretty", quiet)}>{note}</p>}
        </div>
      </div>
    </div>
  );
}

/** Small screens name fewer tools. */
const ON_PHONES = 4;

const pill = "flex h-10 items-center gap-2 rounded-control px-3 text-sm font-medium whitespace-nowrap transition-colors duration-120";

/** Line by line, for the pricing page. */
export function PlanTable({ className }: { className?: string }) {
  const cell = "px-3 py-4 align-top first:pl-0 md:px-6 md:py-5";
  return (
    <table className={cn("w-full border-collapse text-left max-md:text-sm", className)}>
      <thead>
        <tr className="border-b-4 border-foreground text-h4 md:text-h3">
          <td className="w-[30%]" />
          <th scope="col" className={cn(cell, "w-[33%] font-semibold")}>
            Free
          </th>
          <th scope="col" className={cn(cell, "rounded-t-panel bg-brand-soft font-semibold")}>
            Pro
          </th>
        </tr>
      </thead>
      <tbody>
        {planRows.map((row) => (
          <tr key={row.label} className="border-b">
            <th scope="row" className={cn(cell, "font-medium")}>
              {row.label}
            </th>
            <td className={cn(cell, "text-muted-foreground")}>{row.free ?? <NotIncluded />}</td>
            <td className={cn(cell, "bg-brand-tint font-medium")}>{row.pro ?? <NotIncluded />}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function NotIncluded() {
  return (
    <>
      <Minus aria-hidden className="size-5 text-tertiary" strokeWidth={1.75} />
      <span className="sr-only">Not included</span>
    </>
  );
}
