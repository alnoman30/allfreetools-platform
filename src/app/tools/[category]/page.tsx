import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { IconTile } from "@/components/tools/icon-tile";
import { ToolGrid } from "@/components/tools/tool-grid";
import { Button } from "@/components/ui/button";
import { categories } from "@/data/categories";
import { menuTools } from "@/lib/menu";
import { categoryHref, categoryIcon, countLabel, filledCategories, getCategory, getToolsInCategory, toneOf, toolCount } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface Props {
  params: Promise<{ category: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return categories.map((category) => ({ category: category.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = getCategory((await params).category);
  if (!category) return {};
  return {
    title: category.name,
    description: category.description,
    alternates: { canonical: categoryHref(category.slug) },
    // An empty list is of no use in a search engine.
    ...(getToolsInCategory(category.slug).length ? {} : { robots: { index: false, follow: true } }),
  };
}

export default async function CategoryPage({ params }: Props) {
  const category = getCategory((await params).category);
  if (!category) notFound();
  const tools = menuTools(category.slug);

  return (
    <div style={toneOf(category.slug)} className="tone">
      {/* The heading stays small, so that the tools are the first thing on the page. */}
      <div className="shell pt-4 pb-(--layout-section) lg:pt-5">
        <Breadcrumbs
          items={[
            { label: "All tools", href: "/tools/" },
            { label: category.name, href: categoryHref(category.slug) },
          ]}
        />
        <div className="mt-4 mb-6 flex items-center gap-3.5 md:gap-4 lg:mb-7">
          <IconTile src={categoryIcon(category.slug)} size="lg" />
          <div className="min-w-0">
            <h1 className="text-[1.625rem] leading-8 font-bold tracking-[-0.02em] lg:text-[2.125rem] lg:leading-10">{category.name}</h1>
            <p className="text-pretty text-muted-foreground">
              {category.description}
              {tools.length > 0 && <span className="text-tertiary"> {countLabel(tools.length)}.</span>}
            </p>
          </div>
        </div>
        {tools.length > 0 ? (
          <ToolGrid tools={tools} />
        ) : (
          <div className="flex flex-col items-center rounded-panel border border-dashed border-brand-line/50 bg-brand-tint px-6 py-12 text-center">
            <p className="text-h3 font-semibold">No tools here yet</p>
            <p className="mt-2 max-w-100 text-muted-foreground">They will be listed on this page once they are built.</p>
            <Button asChild variant="outline" className="mt-5">
              <Link href="/tools/">See all {toolCount} tools</Link>
            </Button>
          </div>
        )}
      </div>

      <section aria-labelledby="other-title" className="section-y border-t">
        <div className="shell">
          <h2 id="other-title" className="section-title text-center">
            Other categories
          </h2>
          <ul className="gutter mt-7 grid grid-cols-[minmax(0,1fr)] md:grid-cols-2 lg:mt-10 lg:grid-cols-3 xl:grid-cols-4">
            {filledCategories
              .filter((other) => other.slug !== category.slug)
              .map((other, index) => (
                // Eight are enough on phones: the menu has them all.
                <li key={other.slug} className={cn(index >= 8 && "max-md:hidden")}>
                  <Link href={categoryHref(other.slug)} style={toneOf(other.slug)} className="tone lift group flex h-16 items-center gap-3.5 rounded-panel border bg-subtle px-4">
                    <IconTile src={categoryIcon(other.slug)} size="sm" />
                    <span className="min-w-0 flex-1 truncate font-bold transition-colors duration-120 group-hover:text-brand-text">{other.name}</span>
                    <span className="text-sm text-tertiary">{other.count}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </div>
  );
}
