import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { SectionHeading } from "@/components/sections/section-heading";
import { Icon } from "@/components/tools/icon";
import { Button } from "@/components/ui/button";
import type { Category } from "@/data/types";
import { categoriesWithCount, categoryHref, plural, toolCount } from "@/lib/tools";

export function ExploreCategories() {
  return (
    <section id="categories" tabIndex={-1} aria-labelledby="categories-title" className="section-y outline-none">
      <div className="shell">
        <SectionHeading
          id="categories-title"
          title="Explore categories"
          description="Twelve groups, sorted by what you are working on."
          action={
            <Button asChild variant="outline" className="max-md:hidden">
              <Link href="/tools/">See all {toolCount} tools</Link>
            </Button>
          }
        />
        <ul className="border-t md:grid md:grid-cols-3 md:border-l xl:grid-cols-4">
          {categoriesWithCount.map((category) => (
            <li key={category.slug} className="border-b md:border-r">
              <CategoryCell category={category} count={category.count} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** One row on phones, one cell of the cabinet on larger screens. */
function CategoryCell({ category, count }: { category: Category; count: number }) {
  return (
    <Link
      href={categoryHref(category.slug)}
      className="group grid h-16 grid-cols-[1.5rem_1fr_auto_1.125rem] items-center gap-x-4 px-4 transition-colors duration-120 hover:bg-accent md:h-full md:min-h-47 md:grid-cols-[1fr_auto] md:content-start md:items-start md:px-6 md:pt-6 md:pb-5"
    >
      <Icon name={category.icon} className="size-6 text-brand-text md:size-7" />
      <span className="font-medium group-hover:text-brand-text max-md:leading-5 md:order-3 md:col-span-2 md:mt-11 md:flex md:items-center md:gap-2 md:text-h4 md:font-semibold">
        {category.name}
        <ChevronRight aria-hidden className="size-4.5 text-tertiary group-hover:text-brand-text max-md:hidden" strokeWidth={1.75} />
      </span>
      <span className="text-sm text-tertiary md:order-2">{plural(count, "tool")}</span>
      <ChevronRight aria-hidden className="size-4.5 text-tertiary md:hidden" strokeWidth={1.75} />
      <span className="order-4 col-span-2 mt-2 text-sm text-muted-foreground max-md:hidden">{category.description}</span>
    </Link>
  );
}
