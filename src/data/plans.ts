import { toolCount, freeCount } from "@/lib/tools";

/**
 * What Pro costs, for example { amount: "$9", per: "month" }. While it is `null`, the
 * site says that the price comes at launch.
 */
export const proPrice: { amount: string; per: string } | null = null;

/** Short lists for the two pieces of the plan panel. */
export const planPoints = {
  free: ["Standard limits for file size and daily use", "Many pictures at once in the image tools", "Image tools that never upload your pictures"],
  pro: ["Larger files and more of them each day", "Many files at once in every tool that supports it", "A faster queue where a tool supports it", "Advanced options"],
} as const;

/** The full comparison on the pricing page. `null` means not included. */
export const planRows: readonly { label: string; free: string | null; pro: string | null }[] = [
  { label: "Tools", free: `${freeCount} tools marked Free`, pro: `All ${toolCount} tools` },
  { label: "File size", free: "Standard limit", pro: "Higher limit" },
  { label: "Daily use", free: "Standard limit", pro: "Higher limit" },
  { label: "Many files at once", free: "In the image tools", pro: "In every tool that supports it" },
  { label: "Processing queue", free: "Standard", pro: "Priority where supported" },
  { label: "Advanced options", free: null, pro: "Included" },
];
