import Link from "next/link";

import { CategoryGrid } from "@/components/sections/category-grid";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { categoriesWithCount, toolCount } from "@/lib/tools";

export function ExploreCategories() {
  return (
    <section id="categories" tabIndex={-1} aria-labelledby="categories-title" className="section-y outline-none">
      <div className="shell">
        <SectionHeading
          id="categories-title"
          title="Explore categories"
          description={`${categoriesWithCount.length} groups, sorted by what you are working on.`}
          action={
            <Button asChild variant="outline" className="max-md:hidden">
              <Link href="/tools/">See all {toolCount} tools</Link>
            </Button>
          }
        />
        <CategoryGrid />
      </div>
    </section>
  );
}
