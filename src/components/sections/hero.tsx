
import { HeroShapes } from "@/components/brand/hero-shapes";
import { PhoneSearchButton } from "@/components/search/phone-search-button";
import { ToolSearch } from "@/components/search/tool-search";
import { Icon } from "@/components/tools/icon";
import { ToolLink } from "@/components/tools/tool-link";
import { site } from "@/config/site";
import { getTool } from "@/lib/tools";

/** Fewer shortcuts on small screens. Phones also change the order so two fit on a line. */
const shortcuts = [
  { id: "image/image-compressor", className: "" },
  { id: "image/background-remover", className: "max-md:order-2" },
  { id: "image/heic-to-jpg", className: "max-md:order-1" },
  { id: "image/image-resizer", className: "max-lg:hidden" },
  { id: "image/watermark-image", className: "max-xl:hidden" },
  { id: "image/image-upscaler", className: "max-md:hidden" },
  { id: "image/png-to-jpg", className: "max-xl:hidden" },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="on-brand relative z-10 bg-brand text-primary-foreground">
      <HeroShapes />
      <div className="shell relative py-10 md:py-16 lg:pt-24 lg:pb-20">
        <div className="flex flex-col gap-4 md:gap-5 lg:flex-row lg:items-end lg:justify-between">
          <h1 id="hero-title" className="hero-title">
            Everything You Need. <br />
            One Simple Platform.
          </h1>
          <p className="text-on-brand-muted md:max-w-130 md:text-lead lg:w-72 xl:w-95">{site.description}</p>
        </div>

        <PhoneSearchButton className="mt-8 md:hidden" />
        <ToolSearch variant="hero" className="mt-8 max-md:hidden lg:mt-12" />

        <div className="mt-4 md:mt-5 md:flex md:items-center md:gap-3">
          <p id="shortcuts-label" className="shrink-0 text-sm text-on-brand-muted max-md:mb-2">
            Start with
          </p>
          <ul aria-labelledby="shortcuts-label" className="flex flex-wrap gap-2 md:gap-3">
            {shortcuts.map(({ id, className }) => {
              const tool = getTool(id);
              if (!tool) return null;
              return (
                <li key={id} className={className}>
                  <ToolLink
                    tool={tool}
                    className="flex h-10 items-center gap-2 rounded-control border border-brand-line bg-brand-hover px-3 text-sm font-medium whitespace-nowrap transition-colors duration-120 hover:bg-brand-deep"
                  >
                    <Icon name={tool.icon} className="size-4.5 text-on-brand-muted" />
                    {tool.name}
                  </ToolLink>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
