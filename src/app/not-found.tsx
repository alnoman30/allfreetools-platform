import type { Metadata } from "next";
import Link from "next/link";

import { Button } from "@/components/ui/button";
import { toolCount } from "@/lib/tools";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="shell py-(--layout-section) text-center">
      <h1 className="section-title">This page does not exist</h1>
      <p className="mx-auto mt-3 max-w-150 text-muted-foreground md:text-lead">
        The link may be old, or the address may have a typo. All {toolCount} tools are in one list.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/tools/">See all tools</Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/">Go to the homepage</Link>
        </Button>
      </div>
    </div>
  );
}
