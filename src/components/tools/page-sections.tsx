import { createElement } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUp, Check } from "lucide-react";

import { IconTile } from "@/components/tools/icon-tile";
import { RichText } from "@/components/tools/rich-text";
import { stepIcon } from "@/components/tools/step-icon";
import { ToolLink } from "@/components/tools/tool-link";
import { useIcons } from "@/components/tools/use-icons";
import { Button } from "@/components/ui/button";
import { QuestionList, type Question } from "@/components/ui/question-list";
import { postHref, posts } from "@/content/blog";
import type { PageSections, Tool } from "@/data/types";
import { getTool, toneOf, toolIcon, toolId } from "@/lib/tools";
import { cn } from "@/lib/utils";

/** The parts that follow the tool on every page, from top to bottom. */

const lead = "mt-3 text-pretty text-muted-foreground md:text-lead";
const heading = "mx-auto max-w-190 text-center";

/** What the tool is for, with what goes in and what comes out. */
export function Intro({ tool, children }: { tool: Tool; children: string }) {
  return (
    <section aria-label="Introduction" className="shell pb-(--layout-section)">
      <div className="grid items-center gap-x-14 gap-y-8 rounded-panel bg-brand-tint px-5 py-8 md:px-10 md:py-11 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] xl:px-14">
        <p className="text-pretty md:text-lead md:leading-8">
          <RichText>{children}</RichText>
        </p>
        <div aria-hidden className="flex items-center justify-center gap-3 font-semibold max-md:hidden xl:gap-4">
          <span className="rounded-control bg-card px-4 py-2.5">{tool.input.label}</span>
          <ArrowRight className="size-5 shrink-0 text-brand-text" />
          <IconTile src={toolIcon(tool)} className="size-20" />
          <ArrowRight className="size-5 shrink-0 text-brand-text" />
          <span className="rounded-control bg-card px-4 py-2.5">{tool.output.label}</span>
        </div>
      </div>
    </section>
  );
}

/** The steps as cards, in the order they are done. */
export function Steps({ title, answer, steps }: { title: string; answer?: string; steps: readonly { title: string; body: string }[] }) {
  return (
    <section aria-labelledby="how-title" className="shell pb-(--layout-section)">
      <div className={heading}>
        <h2 id="how-title" className="section-title">
          {title}
        </h2>
        {answer && <p className={lead}>{answer}</p>}
      </div>
      <ol className={cn("gutter mt-8 grid lg:mt-11", steps.length === 4 ? "sm:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-3")}>
        {steps.map((step, index) => (
          <li key={step.title} className="overflow-hidden rounded-panel border bg-card">
            <div aria-hidden className="flex h-20 items-center justify-between bg-brand-soft px-5 md:h-24 md:px-7">
              <span className="grid size-12 place-items-center rounded-control bg-charcoal text-h3 font-bold text-white">{index + 1}</span>
              {createElement(stepIcon(step.title), { className: "size-9 text-brand-text", strokeWidth: 1.5 })}
            </div>
            <div className="px-5 py-6 md:px-7">
              <h3 className="text-h4 leading-6.5 font-bold text-balance">
                <span className="sr-only">Step {index + 1}: </span>
                {step.title}
              </h3>
              <p className="mt-1.5 text-pretty text-muted-foreground">{step.body}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Why people do this, and why they can do it here. */
export function Features({ features, why, here }: Pick<PageSections, "features" | "why" | "here">) {
  return (
    <section aria-labelledby="features-title" className="section-y border-y bg-subtle">
      <div className="shell">
        <div className={heading}>
          <h2 id="features-title" className="section-title">
            {features[0]}
          </h2>
          <p className={lead}>{features[1]}</p>
        </div>
        <div className="gutter mt-8 grid lg:mt-11 lg:grid-cols-2">
          {[why, here].map(({ title, points }) => (
            <div key={title} className="rounded-panel border bg-card px-5 py-7 md:px-9 md:py-9">
              <h3 className="text-h3 font-bold text-balance">{title}</h3>
              <ul className="mt-5 grid gap-4">
                {points.map(([name, text]) => (
                  <li key={name} className="flex gap-3.5">
                    <span aria-hidden className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-brand-soft text-brand-text">
                      <Check className="size-3.5" strokeWidth={3} />
                    </span>
                    <p className="text-pretty text-muted-foreground">
                      <b className="font-semibold text-foreground">{name}:</b> <RichText>{text}</RichText>
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Four everyday jobs, each with the setup that suits it. */
export function Uses({ title, lead: intro, items }: PageSections["uses"]) {
  return (
    <section aria-labelledby="uses-title" className="section-y">
      <div className="shell">
        <div className={heading}>
          <h2 id="uses-title" className="section-title">
            {title}
          </h2>
          <p className={lead}>{intro}</p>
        </div>
        <ul className="mt-9 grid gap-x-9 gap-y-9 sm:grid-cols-2 lg:mt-12 xl:grid-cols-4">
          {items.map(([icon, name, text]) => {
            const Icon = useIcons[icon];
            return (
              <li key={name}>
                <span aria-hidden className="grid size-12 place-items-center rounded-control bg-brand-soft text-brand-text">
                  <Icon className="size-6" strokeWidth={1.75} />
                </span>
                <h3 className="mt-4 text-h4 leading-6.5 font-bold text-balance">{name}</h3>
                <p className="mt-1.5 text-pretty text-muted-foreground">
                  <RichText>{text}</RichText>
                </p>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** The questions, and where the numbers and methods come from. */
export function Questions({ tool, questions, notes }: { tool: Tool; questions: readonly Question[]; notes: readonly string[] }) {
  return (
    <section aria-labelledby="questions-title" className="section-y border-t">
      <div className="shell grid gap-x-14 gap-y-7 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.75fr)] lg:grid-rows-[auto_1fr] xl:gap-x-20">
        <h2 id="questions-title" className="section-title">
          Questions about {tool.name}
        </h2>
        <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <QuestionList questions={questions} firstOpen />
        </div>
        <div>
          <h3 className="text-h4 font-bold">About this tool</h3>
          <div className="mt-2 grid gap-3 text-[0.9375rem] leading-6 text-pretty text-muted-foreground">
            {notes.map((note) => (
              <p key={note}>{note}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/** Back up to the tool. */
export function Closing({ title, text, button }: PageSections["close"]) {
  return (
    <section aria-labelledby="closing-title" className="shell pb-(--layout-section)">
      <div className="grid items-center gap-x-14 gap-y-7 rounded-panel bg-brand-soft px-5 py-9 md:px-10 md:py-12 lg:grid-cols-[minmax(0,1fr)_auto] xl:px-14">
        <div className="max-w-190">
          <h2 id="closing-title" className="text-[1.625rem] leading-8 font-bold tracking-[-0.02em] text-balance lg:text-[2rem] lg:leading-10">
            {title}
          </h2>
          <p className="mt-3 text-pretty text-muted-foreground">
            <RichText>{text}</RichText>
          </p>
        </div>
        <Button asChild variant="amber" className="h-12 px-6 font-semibold max-sm:w-full">
          <a href="#tool">
            {button}
            <ArrowUp />
          </a>
        </Button>
      </div>
    </section>
  );
}

const moreTitles: Record<string, string> = {
  image: "More free tools for pictures",
  pdf: "More free tools for PDF files",
  development: "More free tools for code and numbers",
  security: "More free tools for privacy and secrets",
  marketing: "More free tools for your campaigns",
  "unit-converters": "More free converters",
  "date-time": "More free tools for dates and times",
  "business-finance": "More free money calculators",
  "fun-games": "More free games to play",
  generators: "More free generators and wheels",
  text: "More free tools for your texts",
  "health-fitness": "More free health calculators",
  "home-auto-diy": "More free calculators for home projects",
  education: "More free tools for school",
  "social-media": "More free tools for your posts",
};

/** Other tools, and posts from the blog that go well with this one. */
export function More({ tool, related }: { tool: Tool; related: readonly Tool[] }) {
  const id = toolId(tool);
  const near = (post: (typeof posts)[number]) => (post.tools.includes(id) ? 0 : post.category === tool.category ? 1 : 2);
  const guides = [...posts].sort((a, b) => near(a) - near(b)).slice(0, 3);
  return (
    <section aria-labelledby="more-title" className="section-y border-t">
      <div className="shell">
        <h2 id="more-title" className="section-title">
          {(related.some((other) => other.category === tool.category) && moreTitles[tool.category]) || "More free tools"}
        </h2>
        <ul className="gutter mt-7 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6">
          {related.map((other) => (
            <li key={toolId(other)} style={toneOf(other.category)} className="tone">
              <ToolLink tool={other} className="lift group flex h-full flex-col gap-3.5 rounded-panel border bg-subtle p-4">
                <IconTile src={toolIcon(other)} />
                <span className="leading-5.5 font-semibold text-balance transition-colors duration-120 group-hover:text-brand-text">{other.name}</span>
              </ToolLink>
            </li>
          ))}
        </ul>

        <h3 className="mt-12 text-h3 font-bold">Guides from the blog</h3>
        <ul className="gutter mt-5 grid md:grid-cols-3">
          {guides.map((post) => {
            const first = getTool(post.tools[0]);
            return (
              <li key={post.slug} style={toneOf(post.category)} className="tone">
                <Link href={postHref(post)} prefetch={false} className="group flex h-full items-center gap-4 rounded-panel">
                  <span className="grid h-22 w-28 shrink-0 place-items-center rounded-panel bg-brand-soft">{first && <IconTile src={toolIcon(first)} />}</span>
                  <span className="min-w-0">
                    <span className="block leading-5.5 font-semibold text-pretty group-hover:text-brand-text group-hover:underline group-hover:underline-offset-4">{post.title}</span>
                    <span className="mt-1 block text-sm text-tertiary">Guide, {post.minutes} min read</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
