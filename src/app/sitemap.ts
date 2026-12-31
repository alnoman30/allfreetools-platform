import type { MetadataRoute } from "next";

import { site } from "@/config/site";
import { postHref, posts } from "@/content/blog";
import { tools } from "@/data/tools";
import { categoryHref, filledCategories, toolHref } from "@/lib/tools";

/** Only pages worth finding in a search engine. Categories join with their first tool, planned tools once they are live. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/tools/",
    ...filledCategories.map((category) => categoryHref(category.slug)),
    ...tools.filter((tool) => tool.status === "live").map(toolHref),
    "/pricing/",
    "/about/",
    "/help/",
    "/blog/",
    ...posts.map(postHref),
  ];
  return paths.map((path) => ({ url: new URL(path, site.url).href }));
}
