import type { ReactNode } from "react";

import type { CategorySlug } from "@/data/categories";

export interface Post {
  /** The address: /blog/<slug>/ */
  slug: string;
  title: string;
  /** One or two sentences for the list and for search engines. */
  description: string;
  /** Year-month-day. */
  date: string;
  /** How long it takes to read, in minutes. */
  minutes: number;
  /** Gives the post its color. */
  category: CategorySlug;
  /** The tools it is about, such as "image/heic-to-jpg". The first one gives the icon. */
  tools: readonly string[];
  body: ReactNode;
}
