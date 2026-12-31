import { menuLists, menuOrder, quickLinks } from "@/data/menu";
import type { CategorySlug } from "@/data/categories";
import type { Tool } from "@/data/types";
import { filledCategories, getToolsInCategory } from "@/lib/tools";

export interface MenuGroup {
  name: string;
  category: string;
  tools: readonly Tool[];
}

const place = (order: readonly string[], slug: string) => (order.includes(slug) ? order.indexOf(slug) : order.length);
const sorted = (order: readonly string[]) => [...filledCategories].sort((a, b) => place(order, a.slug) - place(order, b.slug));

/** For phones: the categories of the top bar come first. */
export const menuCategories = sorted(quickLinks.map(({ category }) => category));

/** The tools of a category, the ones that work first. */
export function menuTools(category: string): Tool[] {
  const tools = getToolsInCategory(category);
  return [...tools.filter((tool) => tool.status === "live"), ...tools.filter((tool) => tool.status !== "live")];
}

/** Every tool, in the short lists of the Tools menu. */
export const menuGroups: readonly MenuGroup[] = sorted(menuOrder).flatMap(({ slug, name }) => {
  const tools = menuTools(slug);
  const lists = menuLists[slug as CategorySlug];
  if (!lists) return [{ name, category: slug, tools }];
  const named = new Set(lists.flatMap((list) => list.tools));
  return lists.map((list, index) => ({
    name: list.name,
    category: slug,
    tools: tools.filter((tool) => list.tools.includes(tool.slug) || (index === lists.length - 1 && !named.has(tool.slug))),
  }));
});

/** The same lists with only the tools that work, for the footer. */
export const readyGroups: readonly MenuGroup[] = menuCategories
  .map(({ slug, name }) => ({ name, category: slug, tools: menuTools(slug).filter((tool) => tool.status === "live") }))
  .filter(({ tools }) => tools.length > 0);
