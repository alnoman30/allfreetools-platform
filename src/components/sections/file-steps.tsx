import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { SectionHeading } from "@/components/sections/section-heading";
import { Icon } from "@/components/tools/icon";
import { fileSteps } from "@/data/file-steps";
import { cn } from "@/lib/utils";

/** Light tones, one step stronger each time, and amber for the end of the road. */
const colors = [
  { piece: "bg-brand-tint", body: "text-muted-foreground" },
  { piece: "bg-brand-soft", body: "text-muted-foreground" },
  { piece: "bg-[#c5e3de]", body: "text-foreground" },
  { piece: "bg-[#ffe2a0]", body: "text-foreground" },
];

/** Pieces of the logo joint: each step points into the next. */
export function FileSteps() {
  return (
    <section aria-labelledby="file-steps-title" className="section-y">
      <div className="shell">
        <SectionHeading id="file-steps-title" title="What happens to your file" description="Four steps, from upload to deletion." />
        <ol className="flex flex-col xl:flex-row">
          {fileSteps.map((step, index) => {
            const first = index === 0;
            const last = index === fileSteps.length - 1;
            const { piece, body } = colors[index % colors.length];
            return (
              <li
                key={step.title}
                className={cn(
                  "step flex flex-1 gap-5 px-6 pt-11 pb-9 md:px-8 xl:min-h-66 xl:flex-col xl:gap-0 xl:py-8 xl:pr-9 xl:pl-14",
                  first ? "step-first pt-7 max-xl:rounded-t-panel xl:rounded-l-panel xl:pl-8" : "-mt-3 xl:mt-0 xl:-ml-5",
                  last && "step-last pb-7 max-xl:rounded-b-panel xl:rounded-r-panel",
                  piece,
                )}
              >
                <Icon name={step.icon} className="size-9 shrink-0 xl:size-10" />
                <div className="xl:mt-auto">
                  <h3 className="text-h3 font-semibold">{step.title}</h3>
                  <p className={cn("mt-1.5 text-pretty", body)}>{step.body}</p>
                </div>
              </li>
            );
          })}
        </ol>
        <div className="mt-6 flex flex-col items-start gap-x-6 gap-y-1 md:flex-row md:items-center md:justify-between lg:mt-8">
          <p className="text-muted-foreground">Our privacy policy says what we collect, why, and for how long.</p>
          <Link href="/privacy/" className="inline-flex min-h-11 items-center gap-2 rounded-chip font-medium text-brand-text hover:underline">
            Read the privacy policy
            <ArrowRight aria-hidden className="size-5" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </section>
  );
}
