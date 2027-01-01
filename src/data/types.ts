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
  /** Six digits, such as "#dc3128". */
  color: string;
  description: string;
}

export interface Tool {
  slug: string;
  category: string;
  name: string;
  description: string;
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
  /** Keeps what people enter in their own browser, so it is there after a reload. */
  remembers?: true;
  /** Needs a page of its own to use several processor cores. See next.config.ts. */
  isolated?: boolean;
  /** Extra words people may type when looking for this tool. */
  keywords: readonly string[];
  /** Position among the first tools people see. Set by the team, not by usage data. */
  featured?: number;
}

/** A bar cut into equal parts, such as one inch in 64. */
export interface Strip {
  start: string;
  end: string;
  parts: number;
  /** How many parts are colored. All of them when this is left out. */
  filled?: number;
  /** What the colored part stands for. */
  label: string;
}

/** The sum behind a converter, shown with examples and drawings. */
export interface Explainer {
  title: string;
  lead: string;
  /** Both ways, the one of the page first. */
  formulas: readonly { from: string; by: string; to: string }[];
  /** What the second formula is for. "The other way round" when this is left out. */
  second?: string;
  examples: readonly { from: string; sum: string; to: string }[];
  method: { title: string; lead: string; steps: readonly { title: string; body: string; sum: string }[]; strips?: readonly Strip[] };
  units?: readonly { name: string; sign: string; body: string; facts: readonly (readonly [string, string])[]; picture: string }[];
}

/** Optional page copy for one tool, keyed by "category/slug". */
export interface ToolContent {
  /** For the browser tab and search results, when the name alone says too little. */
  title?: string;
  /** Longer line under the title. Falls back to the tool description. */
  lead?: string;
  explain?: Explainer;
  steps?: readonly { title: string; body: string }[];
  faqs?: readonly { question: string; answer: string }[];
  about?: readonly string[];
  /** Takes the place of the last of the three facts under the tool. */
  point?: string;
}

/** A name in bold and what it means. */
export type Benefit = readonly [name: string, text: string];

/**
 * What every page of a finished tool has to say, next to its steps and questions. The build
 * stops when a tool that works has none of it. `[Merge PDF](pdf/merge-pdf)` links to a tool.
 */
export interface PageSections {
  /** The first paragraph: what it is for, and why here. */
  intro: string;
  /** The title over the steps, and the answer in one or two sentences. */
  how: readonly [title: string, answer: string];
  features: readonly [title: string, lead: string];
  /** Why people do this at all. */
  why: { title: string; points: readonly Benefit[] };
  /** Why with this tool. */
  here: { title: string; points: readonly Benefit[] };
  uses: { title: string; lead: string; items: readonly (readonly [icon: UseIcon, title: string, text: string])[] };
  close: { title: string; text: string; button: string };
}

export type UseIcon = keyof typeof import("@/components/tools/use-icons").useIcons;
