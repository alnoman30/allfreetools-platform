import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SectionHeading } from "@/components/sections/section-heading";
import { ToolGrid } from "@/components/tools/tool-grid";
import { Button } from "@/components/ui/button";
import { liveTools, toolCount } from "@/lib/tools";

/** Picked by the team, not by usage data. Only tools that work are shown. */
export function PopularTools() {
  return (
    <section aria-labelledby="popular-title" className="section-y bg-subtle">
      <div className="shell">
        <SectionHeading
          id="popular-title"
          title="Popular tools"
          description="These work today, and they do the job inside your browser."
          action={
            <Button asChild variant="outline" className="max-md:hidden">
              <Link href="/tools/">
                See all {toolCount} tools
                <ArrowRight strokeWidth={1.75} />
              </Link>
            </Button>
          }
        />
        <ToolGrid tools={liveTools.slice(0, 12)} columns={4} />
      </div>
    </section>
  );
}
