import Link from "next/link";

import { Icon } from "@/components/tools/icon";
import { Button } from "@/components/ui/button";
import type { Tool } from "@/data/types";
import { categoryHref, getCategory } from "@/lib/tools";

/** Calculators, games and other tools with a screen of their own. Each one has to be built. */
export function FormWorkspace({ tool }: { tool: Tool }) {
  const category = getCategory(tool.category);
  return (
    <div className="flex min-h-75 flex-col items-center justify-center rounded-panel bg-subtle px-6 py-8 text-center">
      <Icon name={tool.icon} className="size-9 text-brand-text" />
      <p className="mt-4 text-h3 font-semibold">This tool is not built yet</p>
      <p className="mt-2 max-w-100 text-muted-foreground">It will open right here when it is ready. You can look around the other tools meanwhile.</p>
      {category && (
        <Button asChild variant="outline" className="mt-5">
          <Link href={categoryHref(category.slug)}>More in {category.name}</Link>
        </Button>
      )}
    </div>
  );
}
