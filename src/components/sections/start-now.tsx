import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { toolCount } from "@/lib/tools";

export function StartNow() {
  return (
    <section aria-labelledby="start-title" className="bg-brand-tint">
      <div className="shell py-14 text-center lg:py-20">
        <h2 id="start-title" className="section-title">
          Pick a tool and get it done
        </h2>
        <p className="mx-auto mt-3 max-w-150 text-pretty text-muted-foreground md:text-lead">No account and nothing to install. Open a tool, use it, and close the tab.</p>
        <Button asChild variant="amber" className="mt-7 h-12 px-6 font-semibold">
          <Link href="/tools/">
            See all {toolCount} tools
            <ArrowRight />
          </Link>
        </Button>
      </div>
    </section>
  );
}
