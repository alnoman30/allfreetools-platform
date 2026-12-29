import Link from "next/link";
import { Fragment } from "react";
import { ArrowRight } from "lucide-react";

import { SectionHeading } from "@/components/sections/section-heading";
import { Icon } from "@/components/tools/icon";
import { fileSteps } from "@/data/file-steps";

export function FileSteps() {
  return (
    <section aria-labelledby="file-steps-title" className="section-y">
      <div className="shell">
        <SectionHeading id="file-steps-title" title="What happens to your file" description="Four steps, from upload to deletion." />
        <ol className="flex flex-col gap-3 lg:flex-row lg:items-stretch xl:gap-5">
          {fileSteps.map((step, index) => (
            <Fragment key={step.title}>
              {index > 0 && (
                <li aria-hidden role="presentation" className="flex items-center justify-center">
                  <ArrowRight className="size-6 text-tertiary max-lg:rotate-90" strokeWidth={1.75} />
                </li>
              )}
              <li className="flex flex-1 gap-4 rounded-panel bg-brand-tint p-5 lg:flex-col lg:gap-5 lg:p-5 xl:p-6">
                <span className="grid size-12 shrink-0 place-items-center rounded-control bg-brand-soft text-brand-text">
                  <Icon name={step.icon} className="size-6" />
                </span>
                <div>
                  <h3 className="text-h3 font-semibold">{step.title}</h3>
                  <p className="mt-1 text-muted-foreground lg:mt-2">{step.body}</p>
                </div>
              </li>
            </Fragment>
          ))}
        </ol>
        <div className="mt-8 flex flex-col items-start gap-x-6 border-t pt-6 md:flex-row md:items-center md:justify-between lg:mt-12">
          <p className="text-muted-foreground">Our privacy policy says what we collect, why, and for how long.</p>
          <Link
            href="/privacy/"
            className="inline-flex min-h-11 items-center gap-2 rounded-chip font-medium text-brand-text hover:underline"
          >
            Read the privacy policy
            <ArrowRight aria-hidden className="size-5" strokeWidth={1.75} />
          </Link>
        </div>
      </div>
    </section>
  );
}
