import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { MainNav } from "@/components/layout/main-nav";
import { MobileMenu } from "@/components/layout/mobile-menu";
import { OpenSearchButton } from "@/components/search/open-search-button";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";

export function SiteHeader() {
  return (
    <header className="site-header border-b over-hero:absolute over-hero:inset-x-0 over-hero:top-0 over-hero:z-20 over-hero:border-transparent">
      <div className="shell flex h-15 items-center justify-between md:h-19">
        <div className="flex lg:flex-1">
          <Link href="/" aria-label={`${site.name}, home`} className="rounded-chip">
            <Logo />
          </Link>
        </div>
        <MainNav />
        <div className="flex items-center gap-1 md:gap-2 lg:flex-1 lg:justify-end">
          <Button asChild variant="ghost" className="max-md:hidden over-hero:text-primary-foreground over-hero:hover:bg-white/10">
            <Link href="/sign-in/">Sign in</Link>
          </Button>
          <Button asChild className="max-md:hidden over-hero:bg-amber over-hero:text-on-amber over-hero:[--sweep:#ffd98a]">
            <Link href="/tools/">Get started</Link>
          </Button>
          <OpenSearchButton className="lg:hidden" />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
