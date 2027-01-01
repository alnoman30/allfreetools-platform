import { categories } from "@/data/categories";
import { tools } from "@/data/tools";
import type { Category, Plan, Tool } from "@/data/types";

/** All reads of the tool registry go through this file. */

export const toolCount = tools.length;
export const freeCount = tools.filter((tool) => tool.plan === "free").length;

export const toolsByName: readonly Tool[] = [...tools].sort((a, b) => a.name.localeCompare(b.name, "en"));

/** Tools that work today, the ones the team put forward first. */
export const liveTools: readonly Tool[] = tools.filter((tool) => tool.status === "live").sort((a, b) => (a.featured ?? 50) - (b.featured ?? 50));

/** Tools of one plan: the ones that work first, then the popular ones. */
export function getToolsInPlan(plan: Plan): Tool[] {
  const rank = (tool: Tool) => (tool.status === "live" ? 0 : 100) + (tool.featured ?? 50);
  return tools.filter((tool) => tool.plan === plan).sort((a, b) => rank(a) - rank(b));
}

const byId = new Map(tools.map((tool) => [toolId(tool), tool]));
const categoryBySlug = new Map<string, Category>(categories.map((category) => [category.slug, category]));

export function toolId(tool: Pick<Tool, "category" | "slug">) {
  return `${tool.category}/${tool.slug}`;
}

export function toolHref(tool: Pick<Tool, "category" | "slug">) {
  return `/tools/${tool.category}/${tool.slug}/`;
}

export function categoryHref(slug: string) {
  return `/tools/${slug}/`;
}

/** Each icon is a file with the address of its page, so 800 of them cost nothing until they are seen. */
export function toolIcon(tool: Pick<Tool, "category" | "slug">) {
  return `/icons/${toolId(tool)}.svg`;
}

export function categoryIcon(slug: string) {
  return `/icons/${slug}.svg`;
}

export function getTool(id: string) {
  return byId.get(id);
}

export function getCategory(slug: string) {
  return categoryBySlug.get(slug);
}

/** For the `tone` class: everything inside takes the color of this category. */
export function toneOf(category: string) {
  return { "--tone": getCategory(category)?.color } as React.CSSProperties;
}

export function getToolsInCategory(slug: string) {
  return toolsByName.filter((tool) => tool.category === slug);
}

const counted = categories.map((category) => ({
  ...category,
  count: tools.filter((tool) => tool.category === category.slug).length,
}));

/** Every category, the ones without tools last. */
export const categoriesWithCount = [...counted.filter(({ count }) => count > 0), ...counted.filter(({ count }) => count === 0)];

/** Categories that have something to open. */
export const filledCategories = counted.filter(({ count }) => count > 0);

export function countLabel(count: number) {
  return count ? plural(count, "tool") : "Coming soon";
}

/** Where to look when a category has nothing else to offer yet. */
const neighbors: Record<string, string> = { pdf: "image", security: "text", marketing: "business-finance" };

/** The reverse tool first, then the same category and the same kind of file. */
export function getRelatedTools(tool: Tool, limit = 4): Tool[] {
  const score = (other: Tool) => {
    let points = 0;
    if (other.category === tool.category) points += 4;
    if (other.category === neighbors[tool.category]) points += 3;
    if (other.accepts.some((ext) => tool.accepts.includes(ext))) points += 2;
    if (other.input.label === tool.output.label) points += 1;
    // The way back is the most useful neighbor: LBS to KG next to KG to LBS.
    if (other.input.label === tool.output.label && other.output.label === tool.input.label) points += 5;
    if (other.workspace === tool.workspace && other.output.family === tool.output.family) points += 1;
    // Nothing in common: better no neighbor than a random one.
    if (points === 0) return 0;
    if (other.featured) points += 1;
    // Someone who just finished a job can use this one right away.
    if (other.status === "live") points += 2;
    return points;
  };
  return toolsByName
    .filter((other) => other !== tool)
    .map((other) => ({ other, points: score(other) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points)
    .slice(0, limit)
    .map(({ other }) => other);
}

export function plural(count: number, one: string, many = `${one}s`) {
  return `${count} ${count === 1 ? one : many}`;
}
