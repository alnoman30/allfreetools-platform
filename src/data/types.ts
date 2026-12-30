import type { IconName } from "@/lib/icons";

/** The five families that decide a format chip's color. */
export type FormatFamily = "document" | "image" | "media" | "text" | "data";

/** One half of an in-out pair, for example { label: "PDF", family: "document" }. */
export interface Format {
  label: string;
  family: FormatFamily;
}

export type Plan = "free" | "pro";

/** "planned" tools are listed but not connected. "live" tools work. */
export type ToolStatus = "planned" | "live";

/** Which workspace layout the tool page loads. */
export type Workspace = "document" | "image" | "media" | "text" | "form" | "play";

/** Where the work happens. Drives the privacy note on every tool page. */
export type Runtime = "browser" | "server";

export interface Category {
  slug: string;
  name: string;
  icon: IconName;
  /** Color of its icon tile. */
  tone: FormatFamily;
  description: string;
}

export interface Tool {
  slug: string;
  category: string;
  name: string;
  description: string;
  icon: IconName;
  input: Format;
  output: Format;
  plan: Plan;
  status: ToolStatus;
  workspace: Workspace;
  runtime: Runtime;
  /** File extensions the tool accepts, without the dot. Empty when it takes no file, ["*"] for any file. */
  accepts: readonly string[];
  /** True when the tool works on several files at once. */
  multiple: boolean;
  /** Needs a page of its own to use several processor cores. See next.config.ts. */
  isolated?: boolean;
  /** Extra words people may type when looking for this tool. */
  keywords: readonly string[];
  /** Position among the first tools people see. Set by the team, not by usage data. */
  featured?: number;
}

/** Optional page copy for one tool, keyed by "category/slug". */
export interface ToolContent {
  /** For the browser tab and search results, when the name alone says too little. */
  title?: string;
  /** Longer line under the title. Falls back to the tool description. */
  lead?: string;
  steps?: readonly { title: string; body: string }[];
  faqs?: readonly { question: string; answer: string }[];
  about?: readonly string[];
}
