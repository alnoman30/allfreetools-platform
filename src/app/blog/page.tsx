import type { Metadata } from "next";
import Link from "next/link";

import { IconTile } from "@/components/tools/icon-tile";
import { postDate, postHref, posts } from "@/content/blog";
import { getTool, toneOf, toolIcon } from "@/lib/tools";

export const metadata: Metadata = {
  title: "Blog",
  description: "Short guides to pictures, units and everyday numbers.",
  alternates: { canonical: "/blog/" },
};

export default function Page() {
  return (
    <div className="shell pt-10 pb-(--layout-section) lg:pt-16">
      <h1 className="section-title text-center">Blog</h1>
      <p className="mx-auto mt-3 max-w-150 text-center text-pretty text-muted-foreground md:text-lead">Short guides to pictures, units and everyday numbers.</p>
      <ul className="mt-9 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:mt-12 lg:grid-cols-3 xl:gap-x-8">
        {posts.map((post) => {
          const tool = getTool(post.tools[0]);
          return (
            <li key={post.slug} style={toneOf(post.category)} className="tone group relative">
              <div className="flex aspect-[8/5] items-center justify-center rounded-panel bg-brand-soft">{tool && <IconTile src={toolIcon(tool)} className="size-20" />}</div>
              <h2 className="mt-5 text-h3 font-bold text-balance">
                <Link href={postHref(post)} className="rounded-chip group-hover:text-brand-text after:absolute after:inset-0">
                  {post.title}
                </Link>
              </h2>
              <p className="mt-2 text-pretty text-muted-foreground">{post.description}</p>
              <p className="mt-3 text-sm text-tertiary">
                <time dateTime={post.date}>{postDate(post)}</time>, {post.minutes} min read
              </p>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
