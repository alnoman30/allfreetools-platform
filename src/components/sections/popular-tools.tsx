import { SectionHeading } from "@/components/sections/section-heading";
import { ToolGrid } from "@/components/tools/tool-grid";
import { featuredTools } from "@/lib/tools";

export function PopularTools() {
  return (
    <section aria-labelledby="popular-title" className="section-y bg-subtle">
      <div className="shell">
        <SectionHeading id="popular-title" title="Popular tools" description="Ten everyday jobs to start with." />
        <ToolGrid tools={featuredTools} columns={5} />
      </div>
    </section>
  );
}
