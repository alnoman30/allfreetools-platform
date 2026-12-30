import Link from "next/link";
import { ArrowDown } from "lucide-react";

import { HeroShapes } from "@/components/brand/hero-shapes";
import { PhoneSearchButton } from "@/components/search/phone-search-button";
import { ToolSearch } from "@/components/search/tool-search";
import { ToolLink } from "@/components/tools/tool-link";
import { site } from "@/config/site";
import { categories } from "@/data/categories";
import { getTool } from "@/lib/tools";

const shortcuts = ["image/image-compressor", "image/background-remover", "image/heic-to-jpg", "generators/qr-code-generator"];

/**
 * Fills the first screen. The site header lies on top of it: `data-hero` is what the
 * `over-hero` variant in globals.css looks for.
 */
export function Hero() {
  return (
    <section data-hero aria-labelledby="hero-title" className="on-brand relative z-10 flex min-h-svh flex-col bg-brand text-primary-foreground">
      <div className="shell pt-23 md:pt-34 lg:my-auto lg:pt-23 lg:pb-[7svh]">
        <h1 id="hero-title" className="hero-title">
          Everything You Need. <br />
          One Simple Platform.
        </h1>
        <p className="mt-3.5 max-w-120 text-[1.0625rem] leading-6.5 text-on-brand-muted md:mt-[clamp(1.125rem,3svh,1.75rem)] md:text-lead">
          {site.description}
        </p>

        <PhoneSearchButton className="mt-6.5 md:hidden" />
        <ToolSearch variant="hero" className="mt-[clamp(1.75rem,5svh,2.75rem)] max-md:hidden lg:max-w-190" />

        <div className="mt-4 md:flex md:items-baseline md:gap-6">
          <p id="shortcuts-label" className="shrink-0 text-on-brand-muted max-md:text-sm">
            Start with
          </p>
          <ul aria-labelledby="shortcuts-label" className="flex flex-wrap gap-x-5 md:gap-x-6">
            {shortcuts.map((id) => {
              const tool = getTool(id);
              if (!tool) return null;
              return (
                <li key={id}>
                  <ToolLink
                    tool={tool}
                    className="flex h-10 items-center font-medium whitespace-nowrap underline decoration-transparent decoration-2 underline-offset-6 transition-colors duration-120 hover:decoration-amber max-md:h-9 max-md:text-[0.9375rem]"
                  >
                    {tool.name}
                  </ToolLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="shell pb-5 max-lg:hidden">
        <Link
          href="/#categories"
          className="inline-flex h-11 items-center gap-2.5 rounded-control text-[0.9375rem] font-medium text-on-brand-muted transition-colors duration-120 hover:text-primary-foreground"
        >
          See all {categories.length} categories
          <ArrowDown aria-hidden className="size-5" strokeWidth={1.75} />
        </Link>
      </div>

      <HeroShapes className="max-lg:relative max-lg:mt-6 max-lg:min-h-44 max-lg:flex-1 lg:absolute lg:inset-0 lg:-z-10" />
    </section>
  );
}
