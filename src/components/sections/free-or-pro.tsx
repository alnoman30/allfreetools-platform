import Link from "next/link";

import { Button } from "@/components/ui/button";
import { planRows } from "@/data/plans";
import { cn } from "@/lib/utils";

export function FreeOrPro() {
  return (
    <section aria-labelledby="plans-title" className="section-y bg-subtle">
      <div className="shell flex flex-col gap-8 lg:flex-row lg:justify-between lg:gap-16">
        <div className="lg:w-65 lg:shrink-0 xl:w-80 2xl:w-95">
          <h2 id="plans-title" className="section-title">
            Free or Pro
          </h2>
          <p className="mt-3 max-w-150 text-muted-foreground lg:mt-4">
            Start free. Move to Pro when files get bigger, or when you have a stack of them to get through.
          </p>
        </div>
        <PlanCards className="flex-1" proHref="/pricing/" />
      </div>
    </section>
  );
}

/** `heading` keeps the heading order right: h3 under a section title, h2 under a page title. */
export function PlanCards({ className, proHref, heading = "h3" }: { className?: string; proHref?: string; heading?: "h2" | "h3" }) {
  return (
    <div className={cn("gutter grid md:grid-cols-2", className)}>
      <PlanCard heading={heading} plan="free" title="Free" summary="For quick, everyday jobs." note="Works with every tool marked Free.">
        <Button asChild className="w-full">
          <Link href="/tools/">Get started</Link>
        </Button>
      </PlanCard>
      <PlanCard heading={heading} plan="pro" title="Pro" summary="For big files and daily work." note="Price announced at launch.">
        {proHref ? (
          <Button asChild variant="amber" className="w-full">
            <Link href={proHref}>See Pro details</Link>
          </Button>
        ) : (
          <Button asChild variant="amber" className="w-full">
            <Link href="/tools/?plan=pro">See the Pro tools</Link>
          </Button>
        )}
      </PlanCard>
    </div>
  );
}

function PlanCard({
  heading: Heading,
  plan,
  title,
  summary,
  note,
  children,
}: {
  heading: "h2" | "h3";
  plan: "free" | "pro";
  title: string;
  summary: string;
  note: string;
  children: React.ReactNode;
}) {
  const pro = plan === "pro";
  return (
    <div className={cn("rounded-panel border p-6 min-[375px]:p-8", pro ? "on-brand border-brand bg-brand text-primary-foreground" : "border-input bg-card")}>
      <Heading className="text-h2 font-semibold">{title}</Heading>
      <p className={cn("mt-2", pro ? "text-on-brand-muted" : "text-muted-foreground")}>{summary}</p>
      <dl className="mt-6">
        {planRows.map((row) => (
          <div
            key={row.label}
            className={cn("flex min-h-12 items-center justify-between gap-3 border-t py-2 text-sm", pro && "border-brand-line")}
          >
            <dt className={pro ? "text-on-brand-muted" : "text-muted-foreground"}>{row.label}</dt>
            <dd className={cn("text-right", row[plan] ? "font-medium" : "text-tertiary")}>{row[plan] ?? "Not included"}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-6">{children}</div>
      <p className={cn("mt-3 text-sm", pro ? "text-on-brand-muted" : "text-tertiary")}>{note}</p>
    </div>
  );
}
