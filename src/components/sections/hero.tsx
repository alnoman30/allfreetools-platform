import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { PhoneSearchButton } from "@/components/search/phone-search-button";
import { ToolSearch } from "@/components/search/tool-search";
import { HeroDemos } from "@/components/sections/hero-demos";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { toolCount } from "@/lib/tools";

/** Each of these is a film and a still in public/hero. */
const films = ["background-remover", "crop-image", "image-upscaler", "qr-code-generator", "image-resizer"];

export function Hero() {
  return (
    <section aria-labelledby="hero-title" className="relative z-10">
      <div className="shell grid grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-12 pt-10 pb-14 md:pt-14 lg:min-h-[min(calc(100svh-var(--header)),47rem)] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.02fr)] lg:py-10 xl:gap-x-16">
        <div>
          <h1 id="hero-title" className="hero-title">
            Everything You Need. <br />
            One Simple Platform.
          </h1>
          <p className="mt-4 max-w-135 text-lead text-pretty text-muted-foreground md:mt-6 xl:text-[1.375rem] xl:leading-8.5">{site.description}</p>
          <PhoneSearchButton className="mt-7 md:hidden" />
          <ToolSearch variant="hero" className="mt-8 max-w-155 max-md:hidden" />
          <div className="mt-4 flex flex-wrap gap-3 md:mt-5">
            <Button asChild variant="outline" className="font-semibold max-md:w-full">
              <Link href="/tools/">
                Explore all {toolCount} tools
                <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>
        <HeroDemos films={films} />
      </div>
    </section>
  );
}
