import type { Category } from "./types";

/**
 * Order here is the order on the homepage, in the footer and in the filters.
 * To add a category: add one object here, then list its tools in `tools.ts`.
 */
export const categories = [
  { slug: "pdf", name: "PDF tools", icon: "file-text", description: "Convert, merge, split and shrink PDF files." },
  { slug: "image", name: "Image tools", icon: "image", description: "Resize, compress and convert images." },
  { slug: "video", name: "Video tools", icon: "clapperboard", description: "Convert, trim and compress video clips." },
  { slug: "audio", name: "Audio tools", icon: "audio-lines", description: "Convert, cut and join sound files." },
  { slug: "document", name: "Document tools", icon: "files", description: "Work with Word, Excel, slides and ebooks." },
  { slug: "developer", name: "Developer tools", icon: "code-xml", description: "Format, encode, decode and test code." },
  { slug: "text", name: "Text tools", icon: "type", description: "Count, clean, sort and compare text." },
  { slug: "seo", name: "SEO tools", icon: "scan-search", description: "Check tags, previews and sitemaps." },
  { slug: "ai", name: "AI tools", icon: "wand-sparkles", description: "Summarize, rewrite and translate text." },
  { slug: "calculators", name: "Calculators", icon: "calculator", description: "Work out loans, dates, grades and more." },
  { slug: "convert", name: "File conversion", icon: "arrow-left-right", description: "Move data and files between formats." },
  { slug: "security", name: "Security & privacy", icon: "shield-check", description: "Lock files, make passwords, strip metadata." },
] as const satisfies readonly Category[];
