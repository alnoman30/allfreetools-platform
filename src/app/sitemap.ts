import type { MetadataRoute } from "next";

import { site } from "@/config/site";
import { categories } from "@/data/categories";
import { tools } from "@/data/tools";
import { categoryHref, toolHref } from "@/lib/tools";

/** Only pages worth finding in a search engine. Planned tools join once they are live. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/tools/",
    ...categories.map((category) => categoryHref(category.slug)),
    ...tools.filter((tool) => tool.status === "live").map(toolHref),
    "/pricing/",
    "/about/",
  ];
  return paths.map((path) => ({ url: new URL(path, site.url).href }));
}
