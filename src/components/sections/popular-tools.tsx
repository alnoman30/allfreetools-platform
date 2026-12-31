import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SectionHeading } from "@/components/sections/section-heading";
import { ToolGrid } from "@/components/tools/tool-grid";
import { liveTools, toolCount } from "@/lib/tools";

/** Picked by the team, not by usage data. Only tools that work are shown. */
export function PopularTools() {
  return (
    <section aria-labelledby="popular-title" className="pt-6 pb-(--layout-section) lg:pt-10">
      <div className="shell">
        <SectionHeading id="popular-title" title="Popular tools" description="These work today, and they do the job inside your browser." />
        <ToolGrid tools={liveTools.slice(0, 12)} />
        <p className="mt-8 text-center lg:mt-10">
          <Link href="/tools/" className="group inline-flex min-h-11 items-center gap-2 rounded-chip font-semibold text-brand-text hover:underline">
            See all {toolCount} tools
            <ArrowRight aria-hidden className="size-5 transition-[translate] duration-350 ease-lift group-hover:translate-x-1" />
          </Link>
        </p>
      </div>
    </section>
  );
}
