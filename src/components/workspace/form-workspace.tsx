import Link from "next/link";

import { Icon } from "@/components/tools/icon";
import { Button } from "@/components/ui/button";
import type { Tool } from "@/data/types";
import { categoryHref, getCategory } from "@/lib/tools";

/** Tools with their own fields, such as calculators. Each one needs its own form. */
export function FormWorkspace({ tool }: { tool: Tool }) {
  const category = getCategory(tool.category);
  return (
    <div className="flex min-h-75 flex-col items-center justify-center rounded-panel bg-subtle px-6 py-8 text-center">
      <Icon name={tool.icon} className="size-9 text-brand-text" />
      <p className="mt-4 text-h3 font-semibold">This tool is not built yet</p>
      <p className="mt-2 max-w-100 text-muted-foreground">Its fields will be here when it is ready. You can look around the other tools meanwhile.</p>
      {category && (
        <Button asChild variant="outline" className="mt-5">
          <Link href={categoryHref(category.slug)}>See all {category.name.toLowerCase().replace(/^(pdf|seo|ai)\b/, (word) => word.toUpperCase())}</Link>
        </Button>
      )}
    </div>
  );
}
