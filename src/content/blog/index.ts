import { heicOrJpg } from "./heic-or-jpg";
import { kgToPounds } from "./kg-to-pounds-in-your-head";
import { pixelsForPrint } from "./pixels-for-print";
import type { Post } from "./types";

/** All posts, the newest first. A new post is a file in this folder and a line here. */
export const posts: readonly Post[] = [heicOrJpg, pixelsForPrint, kgToPounds];

export const postHref = (post: Post) => `/blog/${post.slug}/`;
export const getPost = (slug: string) => posts.find((post) => post.slug === slug);

/** "December 31, 2026" */
export const postDate = (post: Post) => new Date(`${post.date}T00:00:00Z`).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" });
