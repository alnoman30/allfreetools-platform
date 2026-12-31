"use client";

import { Search } from "lucide-react";

import { useSearch } from "@/components/search/search-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function OpenSearchButton({ className }: { className?: string }) {
  const { openSearch } = useSearch();
  return (
    <Button variant="ghost" size="icon" aria-label="Search tools" onClick={openSearch} className={cn("text-foreground", className)}>
      <Search strokeWidth={1.75} />
    </Button>
  );
}
