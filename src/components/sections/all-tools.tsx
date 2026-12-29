"use client";

import { useState } from "react";

import { ToolExplorer } from "@/components/tools/tool-explorer";
import { emptyFilters } from "@/lib/explorer";

/** The tool list on the homepage. Filters live in memory only. */
export function AllTools() {
  const [filters, setFilters] = useState(emptyFilters);
  return (
    <section id="all-tools" aria-label="All tools" className="section-y">
      <div className="shell">
        <ToolExplorer heading="h2" filters={filters} onFiltersChange={setFilters} />
      </div>
    </section>
  );
}
