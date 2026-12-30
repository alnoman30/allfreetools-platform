import type { Category } from "./types";

/**
 * Order here is the order on the homepage, in the footer and in the filters.
 * Groups that have no tools yet are kept, but listed after the others.
 * To add a category: add one object here, then list its tools in `tools.ts`.
 */
export const categories = [
  { slug: "fun-games", name: "Fun & Games", icon: "gamepad-2", tone: "data", description: "Small games and tools to pass the time." },
  { slug: "date-time", name: "Date & Time", icon: "calendar-days", tone: "text", description: "Count days and hours, work out ages and keep time." },
  { slug: "unit-converters", name: "Unit Converters", icon: "ruler", tone: "data", description: "Change length, weight, heat and volume units." },
  { slug: "business-finance", name: "Business & Finance", icon: "briefcase-business", tone: "image", description: "Work out loans, savings, discounts and tips." },
  { slug: "generators", name: "Generators & Randomizers", icon: "dices", tone: "data", description: "Flip a coin, make a QR code, spin a wheel or find a name." },
  { slug: "ai", name: "AI Tools", icon: "wand-sparkles", tone: "media", description: "Summarize, reword and translate text." },
  { slug: "text", name: "Writing & Text", icon: "type", tone: "text", description: "Count, translate and style your text." },
  { slug: "health-fitness", name: "Health & Fitness", icon: "heart-pulse", tone: "document", description: "Numbers for calories, water, sleep, cycles and training." },
  { slug: "network-web", name: "Network & Web", icon: "globe", tone: "image", description: "Test your devices, websites and connections." },
  { slug: "math", name: "Math Calculators", icon: "calculator", tone: "image", description: "Percentages, fractions, areas and other sums." },
  { slug: "education", name: "Education", icon: "graduation-cap", tone: "data", description: "Grades, typing practice and times tables." },
  { slug: "image", name: "Image Tools", icon: "image", tone: "image", description: "Resize, compress and convert images." },
  { slug: "pdf", name: "PDF Tools", icon: "file-text", tone: "document", description: "Put PDF files together." },
  { slug: "design", name: "Graphics & Design", icon: "palette", tone: "media", description: "Colors, type and layout for design work." },
  { slug: "video-audio", name: "Video & Audio", icon: "clapperboard", tone: "media", description: "Convert, trim and join clips and sound files." },
  { slug: "home-auto-diy", name: "Home, Auto & DIY", icon: "hammer", tone: "document", description: "Numbers for the house, the car and the workshop." },
  { slug: "development", name: "Development", icon: "code-xml", tone: "text", description: "Tidy up code and convert number systems." },
  { slug: "security", name: "Security & Privacy", icon: "shield-check", tone: "image", description: "Hide messages and keep things private." },
  { slug: "productivity", name: "Productivity", icon: "list-checks", tone: "data", description: "Compare documents and handle office work." },
  { slug: "social-media", name: "Social Media", icon: "share-2", tone: "media", description: "Fonts, timestamps and helpers for your posts." },
  { slug: "data-analytics", name: "Data & Analytics", icon: "chart-column", tone: "text", description: "Sort, sum up and chart your numbers." },
  { slug: "marketing", name: "Marketing", icon: "megaphone", tone: "document", description: "Plan and measure your campaigns." },
  { slug: "seo", name: "SEO", icon: "scan-search", tone: "text", description: "Check tags, previews and sitemaps." },
  { slug: "convert", name: "File Conversion & Management", icon: "arrow-left-right", tone: "image", description: "Pack, unpack and convert files and data." },
] as const satisfies readonly Category[];

export type CategorySlug = (typeof categories)[number]["slug"];
