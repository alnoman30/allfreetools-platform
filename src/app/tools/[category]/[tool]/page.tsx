import { existsSync } from "node:fs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ChevronDown, CircleCheck } from "lucide-react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { HowTo } from "@/components/tools/how-to";
import { IconTile } from "@/components/tools/icon-tile";
import { PlanBadge } from "@/components/tools/plan-badge";
import { RecordVisit } from "@/components/tools/record-visit";
import { ToolGrid } from "@/components/tools/tool-grid";
import { Explain } from "@/components/units/explain";
import { Workspace } from "@/components/workspace/workspace";
import { getToolContent, getToolPoints } from "@/data/tool-content";
import { tools } from "@/data/tools";
import { categoryHref, getCategory, getRelatedTools, getTool, toneOf, toolHref, toolIcon, toolId } from "@/lib/tools";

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
  const points = getToolPoints(tool);
  const related = getRelatedTools(tool);

  return (
    <div style={toneOf(category.slug)} className="tone">
      <RecordVisit id={toolId(tool)} />
      {/* Dialogs open outside of this element, so they read the color from here. */}
      <style>{`:root{--page-tone:${category.color}}`}</style>
      <div className="shell pt-4 pb-10 lg:pt-5 lg:pb-14">
        <Breadcrumbs
          items={[
            { label: "All tools", href: "/tools/" },
            { label: category.name, href: categoryHref(category.slug) },
            { label: tool.name, href: toolHref(tool) },
          ]}
        />
        <div className="mx-auto mt-7 max-w-200 text-center lg:mt-6">
          <h1 className="section-title flex items-center justify-center gap-3.5">
            <IconTile src={toolIcon(tool)} className="size-9 lg:size-11" />
            <span>{tool.name}</span>
            {(tool.status !== "live" || tool.plan === "pro") && <PlanBadge tool={tool} className="tracking-normal" />}
          </h1>
          <p className="mt-2.5 text-balance text-muted-foreground md:text-lead">{content.lead}</p>
        </div>
        <div className="mt-7 lg:mt-8">
          <Workspace tool={tool} />
        </div>
        {points.length > 0 && (
          <ul className="mt-7 flex flex-wrap gap-x-10 gap-y-3 max-md:flex-col md:justify-center lg:mt-8">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <CircleCheck aria-hidden className="size-6 shrink-0 fill-[#12a150] stroke-white" />
                {point}
              </li>
            ))}
          </ul>
        )}
      </div>

      {content.explain && <Explain explain={content.explain} />}

      <HowTo tool={tool} steps={content.steps} />

      <Block title="Questions">
        <div className="border-t">
          {content.faqs.map((faq, index) => (
            <details key={faq.question} open={index === 0} className="group border-b">
              <summary className="flex list-none items-center justify-between gap-4 rounded-chip py-5 text-h4 leading-6 font-bold hover:text-brand-text [&::-webkit-details-marker]:hidden">
                {faq.question}
                <ChevronDown aria-hidden className="size-5 shrink-0 transition-[rotate] duration-200 group-open:rotate-180" />
              </summary>
              <p className="-mt-1.5 pr-9 pb-5 text-pretty text-muted-foreground">{faq.answer}</p>
            </details>
          ))}
        </div>
      </Block>

      <Block title="About this tool">
        <div className="space-y-4 text-pretty text-muted-foreground md:text-lead">
          {content.about.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
        </div>
      </Block>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="section-y border-t">
          <div className="shell">
            <h2 id="related-title" className="section-title mb-7 text-center lg:mb-10">
              Related tools
            </h2>
            <ToolGrid tools={related} />
          </div>
        </section>
      )}
    </div>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="shell pb-(--layout-section)">
      <div className="mx-auto max-w-200">
        <h2 className="section-title mb-6 text-center lg:mb-8">{title}</h2>
        {children}
      </div>
    </section>
  );
}
