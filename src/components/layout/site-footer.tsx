import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { MenuTool } from "@/components/layout/menu-tool";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { companyNav, legalNav, site } from "@/config/site";
import { quickLinks } from "@/data/menu";
import { readyGroups } from "@/lib/menu";
import { categoryHref, filledCategories, toneOf, toolCount, toolId } from "@/lib/tools";

interface FooterLink {
  label: string;
  href: string;
}

const inBar = quickLinks.map(({ category }) => category as string);
const mainCategories = filledCategories.filter(({ slug }) => inBar.includes(slug)).map(({ slug, name }) => ({ label: name, href: categoryHref(slug) }));
const otherCategories = filledCategories.filter(({ slug }) => !inBar.includes(slug)).map(({ slug, name }) => ({ label: name, href: categoryHref(slug) }));

export function SiteFooter() {
  return (
    <footer className="border-t">
      <nav aria-label="Tools that are ready" className="shell pt-10 pb-6 max-md:hidden lg:pt-12">
        <div className="grid grid-cols-3 gap-x-4 lg:grid-cols-4 xl:grid-cols-6">
          {readyGroups.map((group) => (
            <div key={group.category} style={toneOf(group.category)} className="tone pb-6">
              <h2 className="px-2 pb-1 text-[0.8125rem] leading-6 font-semibold text-tertiary">{group.name}</h2>
              <ul>
                {group.tools.map((tool) => (
                  <li key={toolId(tool)}>
                    <MenuTool tool={tool} />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </nav>

      <div className="border-t max-md:border-t-0">
        <div className="shell grid gap-x-10 gap-y-10 py-10 md:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_repeat(3,minmax(0,1fr))_minmax(0,1.6fr)] lg:py-12">
          <div>
            <Logo />
            <p className="mt-4 max-w-75 text-sm leading-5.5 text-muted-foreground">Online tools for files, text and numbers. Pick one, use it, get on with your day.</p>
            <Link href="/tools/" className="mt-3 inline-flex min-h-9 items-center rounded-chip text-sm font-semibold text-brand-text hover:underline">
              See all {toolCount} tools
            </Link>
          </div>
          <NewsletterForm className="max-w-100 lg:order-last" />
          <div className="grid grid-cols-2 gap-x-6 gap-y-9 md:col-span-2 md:grid-cols-3 lg:col-span-3">
            <FooterGroup title="Main tools" links={mainCategories} />
            <FooterGroup title="More tools" links={otherCategories} />
            <div className="grid content-start gap-9 max-md:col-span-2 max-md:grid-cols-2 max-md:gap-6">
              <FooterGroup title="Company" links={companyNav} />
              <FooterGroup title="Legal" links={legalNav} />
            </div>
          </div>
        </div>
      </div>

      <div className="bg-subtle">
        <p className="shell py-5 text-sm text-muted-foreground">
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}

function FooterGroup({ title, links }: { title: string; links: readonly FooterLink[] }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm leading-5 font-semibold">{title}</h2>
      <ul className="mt-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="inline-flex min-h-8 items-center rounded-chip py-1 text-sm leading-5 text-muted-foreground hover:text-brand-text hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
