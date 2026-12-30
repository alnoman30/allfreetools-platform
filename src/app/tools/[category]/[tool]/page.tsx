import { existsSync } from "node:fs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Minus, Plus } from "lucide-react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { FileLabel } from "@/components/tools/file-label";
import { IOPair } from "@/components/tools/io-pair";
import { IconTile } from "@/components/tools/icon-tile";
import { PlanBadge } from "@/components/tools/plan-badge";
import { RecordVisit } from "@/components/tools/record-visit";
import { ToolGrid } from "@/components/tools/tool-grid";
import { Explain } from "@/components/units/explain";
import { Workspace } from "@/components/workspace/workspace";
import { getToolContent } from "@/data/tool-content";
import { tools } from "@/data/tools";
import { categoryHref, getCategory, getRelatedTools, getTool, toolHref, toolIcon, toolId } from "@/lib/tools";

interface Props {
  params: Promise<{ category: string; tool: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  // A forgotten icon should stop the build, not show up as a broken picture.
  const missing = tools.map((tool) => `public${toolIcon(tool)}`).filter((file) => !existsSync(file));
  if (missing.length) throw new Error(`These tools have no icon yet: ${missing.join(", ")}`);
  return tools.map((tool) => ({ category: tool.category, tool: tool.slug }));
}

async function findTool(params: Props["params"]) {
  const { category, tool } = await params;
  return getTool(`${category}/${tool}`);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = await findTool(params);
  if (!tool) return {};
  const { title, lead } = getToolContent(tool);
  return {
    title,
    description: lead,
    alternates: { canonical: toolHref(tool) },
    // A page for a tool that does not work yet should not be in search results.
    robots: tool.status === "live" ? undefined : { index: false, follow: true },
  };
}

export default async function ToolPage({ params }: Props) {
  const tool = await findTool(params);
  const category = tool && getCategory(tool.category);
  if (!tool || !category) notFound();
  const content = getToolContent(tool);
  const related = getRelatedTools(tool);

  return (
    <>
      <RecordVisit id={toolId(tool)} />
      <div className="bg-subtle">
        <div className="shell pt-6 pb-(--layout-section) lg:pt-8">
          <Breadcrumbs
            items={[
              { label: "All tools", href: "/tools/" },
              { label: category.name, href: categoryHref(category.slug) },
              { label: tool.name, href: toolHref(tool) },
            ]}
          />
          <div className="mt-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div className="flex max-w-220 items-start gap-4 md:items-center md:gap-6">
              <IconTile src={toolIcon(tool)} size="lg" />
              <div>
                <h1 className="section-title">{tool.name}</h1>
                <p className="mt-1.5 text-muted-foreground md:mt-2 md:text-lead">{content.lead}</p>
              </div>
            </div>
            <p className="flex items-center gap-3 pb-0.5">
              <IOPair input={tool.input} output={tool.output} />
              <PlanBadge tool={tool} />
            </p>
          </div>
          <div className="mt-8 lg:mt-10">
            <Workspace tool={tool} aside={<FileLabel tool={tool} />} />
          </div>
        </div>
      </div>

      {content.explain && <Explain explain={content.explain} />}

      <Block title="How to use it">
        <ol>
          {content.steps.map((step, index) => (
            <li key={step.title} className="flex gap-5 border-b py-5 first:pt-0 last:border-b-0 last:pb-0">
              <span className="w-6 shrink-0 text-h3 font-semibold text-brand-text">{index + 1}</span>
              <div>
                <h3 className="text-h4 font-semibold">{step.title}</h3>
                <p className="mt-1 text-muted-foreground">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </Block>

      <Block title="Questions">
        {content.faqs.map((faq, index) => (
          <details key={faq.question} open={index === 0} className="group border-b lg:first:-mt-5">
            <summary className="flex list-none items-center justify-between gap-4 rounded-chip py-5 text-h4 font-semibold hover:text-brand-text [&::-webkit-details-marker]:hidden">
              {faq.question}
              <Plus aria-hidden className="size-5 shrink-0 text-brand-text group-open:hidden" strokeWidth={1.75} />
              <Minus aria-hidden className="hidden size-5 shrink-0 text-brand-text group-open:block" strokeWidth={1.75} />
            </summary>
            <p className="-mt-2 max-w-170 pb-5 text-muted-foreground">{faq.answer}</p>
          </details>
        ))}
      </Block>

      <Block title="About this tool">
        <div className="max-w-180 space-y-4 text-muted-foreground">
          {content.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Block>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-subtle py-14 lg:py-18">
          <div className="shell">
            <h2 id="related-title" className="mb-6 text-h2 font-semibold lg:mb-8">
              Related tools
            </h2>
            <ToolGrid tools={related} columns={4} />
          </div>
        </section>
      )}
    </>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="border-t py-14 lg:py-18">
      <div className="shell flex flex-col gap-6 lg:flex-row lg:gap-16">
        <h2 className="text-h2 font-semibold lg:w-65 lg:shrink-0 xl:w-95">{title}</h2>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
    </section>
  );
}
