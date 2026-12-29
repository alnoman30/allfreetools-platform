"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

import { ToolExplorer } from "@/components/tools/tool-explorer";
import { emptyFilters, parseFilters, serializeFilters } from "@/lib/explorer";

/** The tool list with its filters in the address bar, so a list can be shared. */
export function ToolsExplorer() {
  const params = useSearchParams().toString();
  const [filters, setFilters] = useState(() => parseFilters(params));
  const [seen, setSeen] = useState(params);
  const [written, setWritten] = useState(params);
  const next = serializeFilters(filters);

  // The address changed from outside: a link, the search dialog or the back button.
  if (params !== seen) {
    setSeen(params);
    if (params !== written) {
      setFilters(parseFilters(params));
      setWritten(params);
    }
  }

  // Write our own changes after a short pause, so typing stays fast.
  useEffect(() => {
    if (next === written || params !== seen) return;
    const timer = setTimeout(() => {
      setWritten(next);
      window.history.replaceState(null, "", next ? `?${next}` : window.location.pathname);
    }, 250);
    return () => clearTimeout(timer);
  }, [next, written, params, seen]);

  return <ToolExplorer heading="h1" filters={filters} onFiltersChange={setFilters} />;
}

/** What the server sends: the full list without filters. */
export function ToolsExplorerFallback() {
  return <ToolExplorer heading="h1" filters={emptyFilters} onFiltersChange={() => {}} />;
}
