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

/**
 * A menu shows only a few tools of a category. The ones named here come first, then the
 * others in their own order. Tools that do not work yet are never shown in a menu.
 */
export const menuFirst: Partial<Record<CategorySlug, readonly string[]>> = {
  image: ["background-remover", "image-compressor", "image-resizer", "image-upscaler", "crop-image", "watermark-image", "png-to-jpg", "jpg-to-png", "heic-to-jpg"],
};

/** Large categories can have short lists with a name of their own, each with its first few tools. */
export const menuLists: Partial<Record<CategorySlug, readonly { name: string; tools: readonly string[] }[]>> = {
  "unit-converters": [
    { name: "Length", tools: ["cm-to-inches", "inches-to-cm", "mm-to-inches", "feet-to-meters", "meters-to-feet", "feet-to-inches", "km-to-miles", "miles-to-km"] },
    { name: "Weight & Kitchen", tools: ["kg-to-lbs", "lbs-to-kg", "grams-to-ounces", "grams-to-cups", "cups-to-grams", "tbsp-to-cups", "ml-to-oz", "oz-to-ml"] },
    { name: "Temperature & More", tools: ["celsius-to-fahrenheit", "fahrenheit-to-celsius", "temperature-converter", "mb-to-gb", "degrees-to-radians", "bar-to-psi", "watts-to-amps"] },
  ],
};
