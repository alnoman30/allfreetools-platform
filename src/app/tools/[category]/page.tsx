import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Icon } from "@/components/tools/icon";
import { ToolRow } from "@/components/tools/tool-row";
import { categories } from "@/data/categories";
import { categoriesWithCount, categoryHref, getCategory, getToolsInCategory, plural, toolId } from "@/lib/tools";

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
  };
}

export default async function CategoryPage({ params }: Props) {
  const category = getCategory((await params).category);
  if (!category) notFound();
  const tools = getToolsInCategory(category.slug);

  return (
    <>
      <div className="shell pt-6 pb-(--layout-section) lg:pt-8">
        <Breadcrumbs
          items={[
            { label: "All tools", href: "/tools/" },
            { label: category.name, href: categoryHref(category.slug) },
          ]}
        />
        <div className="mt-6 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
          <div>
            <h1 className="section-title">{category.name}</h1>
            <p className="mt-2 text-muted-foreground md:mt-3 md:text-lead">{category.description}</p>
          </div>
          <p className="text-muted-foreground md:text-lead">{plural(tools.length, "tool")}</p>
        </div>
        <ul className="@container mt-8 border-t lg:mt-10">
          {tools.map((tool) => (
            <li key={toolId(tool)}>
              <ToolRow tool={tool} showCategory={false} />
            </li>
          ))}
        </ul>
      </div>

      <section aria-labelledby="other-title" className="section-y bg-subtle">
        <div className="shell">
          <h2 id="other-title" className="text-h2 font-semibold">
            Other categories
          </h2>
          <ul className="mt-6 grid gap-x-6 border-t md:grid-cols-2 lg:grid-cols-3">
            {categoriesWithCount
              .filter((other) => other.slug !== category.slug)
              .map((other) => (
                <li key={other.slug} className="border-b">
                  <Link href={categoryHref(other.slug)} className="group flex h-15 items-center gap-4 px-1">
                    <Icon name={other.icon} className="size-5.5 text-brand-text" />
                    <span className="flex-1 font-medium group-hover:text-brand-text group-hover:underline">{other.name}</span>
                    <span className="text-sm text-tertiary">{plural(other.count, "tool")}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </div>
      </section>
    </>
  );
}
