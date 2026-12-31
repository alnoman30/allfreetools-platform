import type { Category } from "./types";

/**
 * Order here is the order on the homepage, in the footer and in the filters.
 * Groups that have no tools yet are kept, but listed after the others.
 * To add a category: add one object here and its icon in `public/icons/<slug>.svg`,
 * then list its tools in `tools.ts`.
 * `color` fills the file box, the buttons and the icons of its tools. White text stands
 * on it, so it needs a contrast of at least 4.5 to white.
 */
export const categories = [
  { slug: "fun-games", name: "Fun & Games", color: "#c02fa3", description: "Small games and tools to pass the time." },
  { slug: "date-time", name: "Date & Time", color: "#0a78b8", description: "Count days and hours, work out ages and keep time." },
  { slug: "unit-converters", name: "Unit Converters", color: "#c65200", description: "Change length, weight, heat and volume units." },
  { slug: "business-finance", name: "Business & Finance", color: "#08807a", description: "Work out loans, savings, discounts and tips." },
  { slug: "generators", name: "Generators & Randomizers", color: "#4a52e0", description: "Flip a coin, make a QR code, spin a wheel or find a name." },
  { slug: "ai", name: "AI Tools", color: "#4a52e0", description: "Summarize, reword and translate text." },
  { slug: "text", name: "Writing & Text", color: "#14854a", description: "Count, translate and style your text." },
  { slug: "health-fitness", name: "Health & Fitness", color: "#d62f6e", description: "Numbers for calories, water, sleep, cycles and training." },
  { slug: "network-web", name: "Network & Web", color: "#07819c", description: "Test your devices, websites and connections." },
  { slug: "math", name: "Math Calculators", color: "#2456e6", description: "Percentages, fractions, areas and other sums." },
  { slug: "education", name: "Education", color: "#9b34c4", description: "Grades, typing practice and times tables." },
  { slug: "image", name: "Image Tools", color: "#7350e0", description: "Resize, compress and convert images." },
  { slug: "pdf", name: "PDF Tools", color: "#dc3128", description: "Put PDF files together." },
  { slug: "design", name: "Graphics & Design", color: "#c02fa3", description: "Colors, type and layout for design work." },
  { slug: "video-audio", name: "Video & Audio", color: "#2456e6", description: "Convert, trim and join clips and sound files." },
  { slug: "home-auto-diy", name: "Home, Auto & DIY", color: "#467d14", description: "Numbers for the house, the car and the workshop." },
  { slug: "development", name: "Development", color: "#54627a", description: "Tidy up code and convert number systems." },
  { slug: "security", name: "Security & Privacy", color: "#3a4fb0", description: "Hide messages and keep things private." },
  { slug: "productivity", name: "Productivity", color: "#14854a", description: "Compare documents and handle office work." },
  { slug: "social-media", name: "Social Media", color: "#c7348a", description: "Fonts, timestamps and helpers for your posts." },
  { slug: "data-analytics", name: "Data & Analytics", color: "#0a78b8", description: "Sort, sum up and chart your numbers." },
  { slug: "marketing", name: "Marketing", color: "#cf4a12", description: "Plan and measure your campaigns." },
  { slug: "seo", name: "SEO", color: "#14854a", description: "Check tags, previews and sitemaps." },
  { slug: "convert", name: "File Conversion & Management", color: "#a26600", description: "Pack, unpack and convert files and data." },
] as const satisfies readonly Category[];

export type CategorySlug = (typeof categories)[number]["slug"];
