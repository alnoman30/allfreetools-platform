import type { CategorySlug } from "./categories";

/** Categories with a place of their own in the top bar, with a name that is short enough for it. */
export const quickLinks: readonly { category: CategorySlug; label: string }[] = [
  { category: "image", label: "Image" },
  { category: "pdf", label: "PDF" },
  { category: "unit-converters", label: "Units" },
  { category: "date-time", label: "Time" },
  { category: "business-finance", label: "Finance" },
  { category: "fun-games", label: "Games" },
];

/** First in the Tools menu. The others follow in their own order. This one makes the columns come out even. */
export const menuOrder: readonly CategorySlug[] = ["image", "pdf", "fun-games", "unit-converters", "date-time", "business-finance"];

/**
 * Large categories can be cut into smaller lists for the Tools menu. A tool that is not
 * named here goes into the last list, so a new tool can never get lost.
 */
export const menuLists: Partial<Record<CategorySlug, readonly { name: string; tools: readonly string[] }[]>> = {
  "unit-converters": [
    { name: "Length", tools: ["mm-to-inches", "cm-to-inches", "inches-to-cm", "feet-to-inches", "feet-to-meters", "meters-to-feet", "km-to-miles", "miles-to-km"] },
    { name: "Weight & Kitchen", tools: ["kg-to-lbs", "lbs-to-kg", "grams-to-ounces", "grams-to-cups", "cups-to-grams", "tbsp-to-cups", "ml-to-oz", "oz-to-ml"] },
    { name: "Other Units", tools: ["celsius-to-fahrenheit", "fahrenheit-to-celsius", "temperature-converter", "mb-to-gb", "degrees-to-radians", "bar-to-psi", "watts-to-amps"] },
  ],
};
