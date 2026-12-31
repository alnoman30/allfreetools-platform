import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { ToolCard } from "@/components/tools/tool-card";
import { getPost, postDate, postHref, posts } from "@/content/blog";
import { getTool, toneOf, toolId } from "@/lib/tools";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => posts.map(({ slug }) => ({ slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getPost((await params).slug);
  if (!post) return {};
  const { title, description, date } = post;
  return { title, description, alternates: { canonical: postHref(post) }, openGraph: { type: "article", title, description, publishedTime: date, url: postHref(post) } };
}

export default async function Page({ params }: Props) {
  const post = getPost((await params).slug);
  if (!post) notFound();
  const postTools = post.tools.flatMap((id) => getTool(id) ?? []);
  return (
    <article style={toneOf(post.category)} className="tone">
      <div className="shell pt-8 pb-(--layout-section) lg:pt-12">
        <div className="mx-auto max-w-180">
          <Link href="/blog/" className="inline-flex min-h-11 items-center gap-2 rounded-chip font-medium text-muted-foreground hover:text-brand-text">
            <ArrowLeft aria-hidden className="size-4.5" />
            Blog
          </Link>
          <h1 className="section-title mt-3 text-balance">{post.title}</h1>
          <p className="mt-3 text-sm text-tertiary">
            <time dateTime={post.date}>{postDate(post)}</time>, {post.minutes} min read
          </p>
          <div className="article mt-7">{post.body}</div>
          <h2 className="mt-12 border-t pt-8 text-h3 font-bold">Tools for this</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2">
            {postTools.map((tool) => (
              <li key={toolId(tool)}>
                <ToolCard tool={tool} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </article>
  );
}
