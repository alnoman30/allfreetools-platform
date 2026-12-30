import type { Category } from "./types";

/**
 * Order here is the order on the homepage, in the footer and in the filters.
 * Groups that have no tools yet are kept, but listed after the others.
 * To add a category: add one object here and its icon in `public/icons/<slug>.svg`,
 * then list its tools in `tools.ts`.
 */
export const categories = [
  { slug: "fun-games", name: "Fun & Games", description: "Small games and tools to pass the time." },
  { slug: "date-time", name: "Date & Time", description: "Count days and hours, work out ages and keep time." },
  { slug: "unit-converters", name: "Unit Converters", description: "Change length, weight, heat and volume units." },
  { slug: "business-finance", name: "Business & Finance", description: "Work out loans, savings, discounts and tips." },
  { slug: "generators", name: "Generators & Randomizers", description: "Flip a coin, make a QR code, spin a wheel or find a name." },
  { slug: "ai", name: "AI Tools", description: "Summarize, reword and translate text." },
  { slug: "text", name: "Writing & Text", description: "Count, translate and style your text." },
  { slug: "health-fitness", name: "Health & Fitness", description: "Numbers for calories, water, sleep, cycles and training." },
  { slug: "network-web", name: "Network & Web", description: "Test your devices, websites and connections." },
  { slug: "math", name: "Math Calculators", description: "Percentages, fractions, areas and other sums." },
  { slug: "education", name: "Education", description: "Grades, typing practice and times tables." },
  { slug: "image", name: "Image Tools", description: "Resize, compress and convert images." },
  { slug: "pdf", name: "PDF Tools", description: "Put PDF files together." },
  { slug: "design", name: "Graphics & Design", description: "Colors, type and layout for design work." },
  { slug: "video-audio", name: "Video & Audio", description: "Convert, trim and join clips and sound files." },
  { slug: "home-auto-diy", name: "Home, Auto & DIY", description: "Numbers for the house, the car and the workshop." },
  { slug: "development", name: "Development", description: "Tidy up code and convert number systems." },
  { slug: "security", name: "Security & Privacy", description: "Hide messages and keep things private." },
  { slug: "productivity", name: "Productivity", description: "Compare documents and handle office work." },
  { slug: "social-media", name: "Social Media", description: "Fonts, timestamps and helpers for your posts." },
  { slug: "data-analytics", name: "Data & Analytics", description: "Sort, sum up and chart your numbers." },
  { slug: "marketing", name: "Marketing", description: "Plan and measure your campaigns." },
  { slug: "seo", name: "SEO", description: "Check tags, previews and sitemaps." },
  { slug: "convert", name: "File Conversion & Management", description: "Pack, unpack and convert files and data." },
] as const satisfies readonly Category[];

export type CategorySlug = (typeof categories)[number]["slug"];
