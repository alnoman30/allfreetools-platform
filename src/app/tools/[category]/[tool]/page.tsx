import { existsSync } from "node:fs";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CircleCheck } from "lucide-react";

import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { IconTile } from "@/components/tools/icon-tile";
import { Closing, Features, Intro, More, Questions, Steps, Uses } from "@/components/tools/page-sections";
import { PlanBadge } from "@/components/tools/plan-badge";
import { RecordVisit } from "@/components/tools/record-visit";
import { Explain } from "@/components/units/explain";
import { Workspace } from "@/components/workspace/workspace";
import { sections } from "@/data/sections";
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
  // So does a finished tool without its own text, or a text for a tool that is gone.
  const silent = tools.filter((tool) => tool.status === "live" && !sections[toolId(tool)]).map(toolId);
  if (silent.length && process.env.NODE_ENV === "production") throw new Error(`These tools have no text in src/data/sections yet: ${silent.join(", ")}`);
  const lost = Object.keys(sections).filter((id) => !getTool(id));
  if (lost.length) throw new Error(`There is no tool for these texts: ${lost.join(", ")}`);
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
  const own = sections[toolId(tool)];

  return (
    <div style={toneOf(category.slug)} className="tone">
      <RecordVisit id={toolId(tool)} />
      {/* Dialogs open outside of this element, so they read the color from here. */}
      <style>{`:root{--page-tone:${category.color}}`}</style>
      <div className="shell pt-4 pb-10 lg:pt-5 lg:pb-14">
        <div data-hush>
          <Breadcrumbs
            items={[
              { label: "All tools", href: "/tools/" },
              { label: category.name, href: categoryHref(category.slug) },
              { label: tool.name, href: toolHref(tool) },
            ]}
          />
        </div>
        <div data-hush className="mx-auto mt-7 max-w-200 text-center lg:mt-6">
          <h1 className="section-title flex items-center justify-center gap-3.5">
            <IconTile src={toolIcon(tool)} className="size-9 lg:size-11" />
            <span>{tool.name}</span>
            {(tool.status !== "live" || tool.plan === "pro") && <PlanBadge tool={tool} className="tracking-normal" />}
          </h1>
          <p className="mt-2.5 text-balance text-muted-foreground md:text-lead">{content.lead}</p>
        </div>
        <div id="tool" className="mt-7 scroll-mt-24 lg:mt-8">
          <Workspace tool={tool} />
        </div>
        {points.length > 0 && (
          <ul data-hush className="mt-7 flex flex-wrap gap-x-10 gap-y-3 max-md:flex-col md:justify-center lg:mt-8">
            {points.map((point) => (
              <li key={point} className="flex items-center gap-3">
                <CircleCheck aria-hidden className="size-6 shrink-0 fill-[#12a150] stroke-white" />
                {point}
              </li>
            ))}
          </ul>
        )}
      </div>

      {own && <Intro tool={tool}>{own.intro}</Intro>}
      <Steps title={own?.how[0] ?? `How to use the ${tool.name}`} answer={own?.how[1]} steps={content.steps} />
      {content.explain && <Explain explain={content.explain} />}
      {own && <Features features={own.features} why={own.why} here={own.here} />}
      {own && <Uses {...own.uses} />}
      <Questions tool={tool} questions={content.faqs} notes={content.about} />
      {own && <Closing {...own.close} />}
      <More tool={tool} related={getRelatedTools(tool, 6)} />
    </div>
  );
}
