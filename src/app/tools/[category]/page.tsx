import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Icon } from "@/components/tools/icon";
import { IconTile } from "@/components/tools/icon-tile";
import { ToolGrid } from "@/components/tools/tool-grid";
import { Button } from "@/components/ui/button";
import { categories } from "@/data/categories";
import { categoriesWithCount, categoryHref, countLabel, getCategory, getToolsInCategory, toolCount } from "@/lib/tools";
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
  const tools = getToolsInCategory(category.slug);
  const ready = tools.filter((tool) => tool.status === "live");
  const planned = tools.filter((tool) => tool.status !== "live");

  return (
    <>
      <div className="bg-subtle">
        <div className="shell pt-6 pb-8 lg:pt-8 lg:pb-12">
          <Breadcrumbs
            items={[
              { label: "All tools", href: "/tools/" },
              { label: category.name, href: categoryHref(category.slug) },
            ]}
          />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
            <div className="flex items-start gap-4 md:items-center md:gap-6">
              <IconTile name={category.icon} tone={category.tone} size="lg" />
              <div>
                <h1 className="section-title">{category.name}</h1>
                <p className="mt-1.5 text-muted-foreground md:mt-2 md:text-lead">{category.description}</p>
              </div>
            </div>
            <p className="text-muted-foreground md:text-lead">{countLabel(tools.length)}</p>
          </div>
        </div>
      </div>
      <div className="shell pt-8 pb-(--layout-section) lg:pt-12">
        {tools.length > 0 ? (
          <div className="space-y-12 lg:space-y-16">
            {[
              { title: "Ready to use", list: ready },
              { title: "Coming next", list: planned },
            ].map(
              ({ title, list }) =>
                list.length > 0 && (
                  <section key={title} aria-label={title}>
                    <h2 className="mb-5 text-h3 font-semibold lg:mb-6">{title}</h2>
                    <ToolGrid tools={list} columns={4} />
                  </section>
                ),
            )}
          </div>
        ) : (
          <div className="mt-8 flex flex-col items-center rounded-panel bg-subtle px-6 py-12 text-center lg:mt-10">
            <Icon name={category.icon} className="size-9 text-brand-text" />
            <p className="mt-4 text-h3 font-semibold">No tools here yet</p>
            <p className="mt-2 max-w-100 text-muted-foreground">They will be listed on this page once they are built.</p>
            <Button asChild variant="outline" className="mt-5">
              <Link href="/tools/">See all {toolCount} tools</Link>
            </Button>
          </div>
        )}
      </div>

      <section aria-labelledby="other-title" className="section-y bg-subtle">
        <div className="shell">
          <h2 id="other-title" className="text-h2 font-semibold">
            Other categories
          </h2>
          <ul className="mt-6 grid gap-x-6 border-t md:grid-cols-2 lg:grid-cols-3">
            {categoriesWithCount
              .filter((other) => other.slug !== category.slug)
              .map((other, index) => (
                // Eight are enough on phones: the footer right below has them all.
                <li key={other.slug} className={cn("border-b", index >= 8 && "max-md:hidden")}>
                  <Link href={categoryHref(other.slug)} className="group flex h-15 items-center gap-4 px-1">
                    <IconTile name={other.icon} tone={other.tone} size="sm" quiet={!other.count} />
                    <span className="flex-1 font-medium group-hover:text-brand-text group-hover:underline">{other.name}</span>
                    <span className="text-sm text-tertiary">{countLabel(other.count)}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </>
  );
}
