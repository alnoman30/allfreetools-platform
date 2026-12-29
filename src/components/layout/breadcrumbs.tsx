import Link from "next/link";
import { Fragment } from "react";
import { ChevronRight } from "lucide-react";

import { site } from "@/config/site";

export interface Crumb {
  label: string;
  href: string;
}

/** The trail above a page title, with the same trail as data for search engines. */
export function Breadcrumbs({ items }: { items: readonly Crumb[] }) {
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.label,
      item: new URL(item.href, site.url).href,
    })),
  };

  return (
    <nav aria-label="Breadcrumbs">
      <ol className="flex flex-wrap items-center gap-2 text-sm">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <Fragment key={item.href}>
              <li>
                {last ? (
                  <span aria-current="page">{item.label}</span>
                ) : (
                  <Link href={item.href} className="inline-flex min-h-6 items-center rounded-chip text-muted-foreground hover:text-brand-text hover:underline">
                    {item.label}
                  </Link>
                )}
              </li>
              {!last && (
                <li aria-hidden role="presentation">
                  <ChevronRight className="size-4 text-tertiary" strokeWidth={1.75} />
                </li>
              )}
            </Fragment>
          );
        })}
      </ol>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
      />
    </nav>
  );
}
