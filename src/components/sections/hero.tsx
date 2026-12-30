import { PhoneSearchButton } from "@/components/search/phone-search-button";
import { ToolSearch } from "@/components/search/tool-search";
import { HeroDemos } from "@/components/sections/hero-demos";
import { site } from "@/config/site";
import { getTool } from "@/lib/tools";

/** Every tool here needs a film and a still in public/hero, named after its slug. */
const demos = ["image/background-remover", "generators/qr-code-generator", "image/image-upscaler", "image/crop-image", "image/image-resizer"];

/**
 * Fills the first screen. The site header lies on top of it: `data-hero` is what the
 * `over-hero` variant in globals.css looks for.
 */
export function Hero() {
  return (
    <section data-hero aria-labelledby="hero-title" className="on-brand relative z-10 flex min-h-svh flex-col bg-brand text-primary-foreground">
      <div className="shell my-auto pt-21 pb-3 text-center md:pt-30 md:pb-8 lg:pt-21 lg:pb-[2svh]">
        <h1 id="hero-title" className="hero-title">
          Everything You Need. <br />
          One Simple Platform.
        </h1>
        <p className="mx-auto mt-3 max-w-90 text-[1.0625rem] leading-6.5 text-balance text-on-brand-muted md:mt-[clamp(1rem,2.6svh,1.625rem)] md:max-w-none md:text-lead">
          {site.description}
        </p>
        <PhoneSearchButton className="mt-5 md:hidden" />
        <ToolSearch variant="hero" className="mx-auto mt-[clamp(1.5rem,4.4svh,2.5rem)] max-w-205 text-left max-md:hidden" />
      </div>
      <HeroDemos tools={demos.flatMap((id) => getTool(id) ?? [])} />
    </section>
  );
}
