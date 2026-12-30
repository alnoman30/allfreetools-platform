import { categories } from "@/data/categories";
import type { Plan, Tool } from "@/data/types";
import { acceptsExtension, searchTools } from "@/lib/search";
import { toolsByName } from "@/lib/tools";

/** Filters of the "All tools" list. Pure functions, so they are easy to test. */
export interface ExplorerFilters {
  query: string;
  plan: Plan | "all";
  categories: readonly string[];
  letter: string | null;
  /** File extension to match, from "Find by file". */
  type: string | null;
}

export const emptyFilters: ExplorerFilters = { query: "", plan: "all", categories: [], letter: null, type: null };

/** "#" stands for names that start with a number, such as 2048 Game. */
export const LETTERS = [..."#ABCDEFGHIJKLMNOPQRSTUVWXYZ"];

export function firstLetter(tool: Tool) {
  const letter = tool.name[0].toUpperCase();
  return /\d/.test(letter) ? "#" : letter;
}

export function hasFilters(filters: ExplorerFilters) {
  return serializeFilters(filters) !== "";
}

export function filterTools(filters: ExplorerFilters, skip?: keyof ExplorerFilters): readonly Tool[] {
  const base = filters.query.trim() ? searchTools(filters.query).tools : toolsByName;
  return base.filter(
    (tool) =>
      (skip === "plan" || filters.plan === "all" || tool.plan === filters.plan) &&
      (skip === "categories" || !filters.categories.length || filters.categories.includes(tool.category)) &&
      (skip === "letter" || !filters.letter || firstLetter(tool) === filters.letter) &&
      (skip === "type" || filters.type === null || acceptsExtension(tool, filters.type)),
  );
}

/** How many tools each option would leave, given the other filters. */
export function countOptions(filters: ExplorerFilters) {
  const forPlan = filterTools(filters, "plan");
  const forCategory = filterTools(filters, "categories");
  return {
    plan: {
      all: forPlan.length,
      free: forPlan.filter((tool) => tool.plan === "free").length,
      pro: forPlan.filter((tool) => tool.plan === "pro").length,
    },
    category: new Map<string, number>(
      categories.map(({ slug }) => [slug, forCategory.filter((tool) => tool.category === slug).length]),
    ),
    letters: new Set(filterTools(filters, "letter").map(firstLetter)),
  };
}

/** "q=merge&plan=free", so a filtered list can be shared as a link. */
export function serializeFilters(filters: ExplorerFilters) {
  const params = new URLSearchParams();
  if (filters.query.trim()) params.set("q", filters.query.trim());
  if (filters.type !== null) params.set("type", filters.type);
  if (filters.categories.length) params.set("category", filters.categories.join(","));
  if (filters.plan !== "all") params.set("plan", filters.plan);
  if (filters.letter) params.set("letter", filters.letter);
  return params.toString();
}

export function parseFilters(search: string): ExplorerFilters {
  const params = new URLSearchParams(search);
  const plan = params.get("plan");
  const letter = params.get("letter")?.toUpperCase() ?? null;
  const known = new Set<string>(categories.map(({ slug }) => slug));
  return {
    query: params.get("q") ?? "",
    plan: plan === "free" || plan === "pro" ? plan : "all",
    categories: (params.get("category") ?? "").split(",").filter((slug) => known.has(slug)),
    letter: letter && LETTERS.includes(letter) ? letter : null,
    type: params.get("type")?.toLowerCase() ?? null,
  };
}
