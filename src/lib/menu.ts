import { menuFirst, menuLists, quickLinks } from "@/data/menu";
import type { CategorySlug } from "@/data/categories";
import type { Tool } from "@/data/types";
import { filledCategories, getToolsInCategory } from "@/lib/tools";

export interface MenuGroup {
  name: string;
  category: string;
  tools: readonly Tool[];
}

const place = (order: readonly string[], slug: string) => (order.includes(slug) ? order.indexOf(slug) : order.length);
const bar = quickLinks.map(({ category }) => category);

/** The categories of the top bar come first. */
export const menuCategories = [...filledCategories].sort((a, b) => place(bar, a.slug) - place(bar, b.slug));

/** The tools of a category, the ones that work first. */
export function menuTools(category: string): Tool[] {
  const tools = getToolsInCategory(category);
  return [...tools.filter((tool) => tool.status === "live"), ...tools.filter((tool) => tool.status !== "live")];
}

/** The first tools of a category for a menu. Only tools that work. */
export function menuPicks(category: string, most: number): Tool[] {
  const first = menuFirst[category as CategorySlug] ?? [];
  const ready = menuTools(category).filter((tool) => tool.status === "live");
  return ready.sort((a, b) => place(first, a.slug) - place(first, b.slug)).slice(0, most);
}

/** The name of the link from a menu to the page of a category. */
export function seeAllLabel(category: string) {
  const { name, count } = menuCategories.find(({ slug }) => slug === category)!;
  if (!menuPicks(category, 1).length) return "See what is coming";
  return count > 1 ? `See all ${count} tools` : `Open ${name}`;
}

/** The short lists of a large category, each with its first few tools. */
export function menuParts(category: string, most: number): { name: string; tools: Tool[] }[] | undefined {
  const ready = menuTools(category).filter((tool) => tool.status === "live");
  return menuLists[category as CategorySlug]
    ?.map(({ name, tools }) => ({ name, tools: ready.filter((tool) => tools.includes(tool.slug)).sort((a, b) => place(tools, a.slug) - place(tools, b.slug)).slice(0, most) }))
    .filter(({ tools }) => tools.length > 0);
}

/** Every tool that works, category by category, for the footer. */
export const readyGroups: readonly MenuGroup[] = menuCategories
  .map(({ slug, name }) => ({ name, category: slug, tools: menuTools(slug).filter((tool) => tool.status === "live") }))
  .filter(({ tools }) => tools.length > 0);
