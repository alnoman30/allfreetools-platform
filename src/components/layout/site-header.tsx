import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { MainNav } from "@/components/layout/main-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { OpenSearchButton } from "@/components/search/open-search-button";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="border-b">
      <div className="shell flex h-15 items-center justify-between md:h-19">
        <div className="flex lg:flex-1">
          <Link href="/" aria-label={`${site.name}, home`} className="rounded-chip">
            <Logo />
          </Link>
        </div>
        <MainNav />
        <div className="flex items-center gap-1 md:gap-2 lg:flex-1 lg:justify-end">
          <Button asChild variant="ghost" className="max-md:hidden">
            <Link href="/sign-in/">Sign in</Link>
          </Button>
          <Button asChild className="max-md:hidden">
            <Link href="/tools/">Get started</Link>
          </Button>
          <OpenSearchButton className="lg:hidden" />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
