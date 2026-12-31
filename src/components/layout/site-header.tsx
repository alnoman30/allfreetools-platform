import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { MainNav } from "@/components/layout/main-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { OpenSearchButton } from "@/components/search/open-search-button";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="site-header sticky top-0 z-40 border-b bg-background">
      <div className="shell flex h-[calc(var(--header)-1px)] items-center gap-4 xl:gap-6">
        <Link href="/" aria-label={`${site.name}, home`} className="shrink-0 rounded-chip">
          <Logo />
        </Link>
        <MainNav />
        <div className="flex shrink-0 items-center gap-1 max-xl:ml-auto">
          <OpenSearchButton />
          <Link href="/pricing/" className="flex h-10 items-center rounded-control px-3 leading-5 font-medium transition-colors duration-120 hover:bg-muted max-2xl:hidden">
            Pricing
          </Link>
          <Link href="/sign-in/" className="mr-2 flex h-10 items-center rounded-control px-3 leading-5 font-medium transition-colors duration-120 hover:bg-muted max-md:hidden">
            Sign in
          </Link>
          <Button asChild variant="amber" className="h-10 px-4 font-semibold max-md:hidden">
            <Link href="/tools/">Get started</Link>
          </Button>
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
