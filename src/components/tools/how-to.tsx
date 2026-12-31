import { ArrowRight } from "lucide-react";

import { IconTile } from "@/components/tools/icon-tile";
import type { Tool } from "@/data/types";
import { toolIcon } from "@/lib/tools";

/** The steps of a tool, with what goes in and what comes out next to them. */
export function HowTo({ tool, steps }: { tool: Tool; steps: readonly { title: string; body: string }[] }) {
  return (
    <section aria-labelledby="how-title" className="shell pt-4 pb-(--layout-section) lg:pt-6">
      <div className="grid overflow-hidden rounded-panel border border-l-6 border-l-brand-line bg-brand-tint lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="px-5 py-8 md:px-9 md:py-10 xl:px-12 xl:py-13">
          <h2 id="how-title" className="text-[1.625rem] leading-8 font-bold tracking-[-0.02em] lg:text-[2rem] lg:leading-10">
            How to use it
          </h2>
          <ol className="mt-6 grid gap-5 lg:mt-7">
            {steps.map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-[color-mix(in_oklab,var(--bg-brand)_24%,white)] text-sm font-bold">
                  {index + 1}
                </span>
                <div className="pt-0.5">
                  <h3 className="text-h4 leading-7 font-bold">{step.title}</h3>
                  <p className="mt-0.5 text-pretty text-muted-foreground">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div aria-hidden className="grid min-h-64 place-items-center bg-brand-soft p-8 max-md:hidden">
          <div className="grid justify-items-center">
            <IconTile src={toolIcon(tool)} className="size-32 xl:size-40" />
            <p className="mt-8 flex max-w-full items-center gap-3 rounded-control bg-card px-5 py-3 font-semibold">
              {tool.input.label}
              <ArrowRight className="size-5 shrink-0 text-brand-text" />
              {tool.output.label}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
