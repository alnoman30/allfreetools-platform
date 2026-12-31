import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { LanguagePicker } from "@/components/layout/language-picker";
import { MenuTool } from "@/components/layout/menu-tool";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { companyNav, legalNav, site } from "@/config/site";
import { quickLinks } from "@/data/menu";
import { readyGroups } from "@/lib/menu";
import { categoryHref, filledCategories, toneOf, toolId } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface FooterLink {
  label: string;
  href: string;
}

const inBar = quickLinks.map(({ category }) => category as string);
/** In the order of the top bar: image and PDF first. */
const mainCategories = inBar
  .flatMap((slug) => filledCategories.find((category) => category.slug === slug) ?? [])
  .map(({ slug, name }) => ({ label: name, href: categoryHref(slug) }));
const otherCategories = filledCategories.filter(({ slug }) => !inBar.includes(slug)).map(({ slug, name }) => ({ label: name, href: categoryHref(slug) }));

export function SiteFooter() {
  return (
    <footer className="border-t">
      <nav aria-label="Tools that are ready" className="shell pt-10 pb-6 max-md:hidden lg:pt-12">
        {/* The lists fill the columns from top to bottom, so a short one leaves no hole. */}
        <div className="columns-3 gap-x-4 lg:columns-4 xl:columns-6">
          {readyGroups.map((group) => (
            <div key={group.category} style={toneOf(group.category)} className="tone break-inside-avoid pb-6">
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
        <div className="shell grid gap-x-10 gap-y-10 py-10 md:grid-cols-2 lg:py-12 min-[84rem]:grid-cols-[minmax(0,15rem)_minmax(0,1fr)_minmax(0,17.5rem)] min-[84rem]:gap-x-14 2xl:gap-x-20">
          <div>
            <Logo />
            <p className="mt-4 max-w-75 text-sm leading-5.5 text-muted-foreground">Online tools for files, text and numbers. Pick one, use it, get on with your day.</p>
          </div>
          <NewsletterForm className="max-w-100 min-[84rem]:order-last" />
          <div className="flex justify-between gap-x-6 gap-y-9 max-md:flex-col md:col-span-2 min-[84rem]:col-span-1">
            <FooterGroup title="Main tools" links={mainCategories} columns="phone" />
            <FooterGroup title="More tools" links={otherCategories} columns="always" />
            <FooterGroup title="Company" links={companyNav} columns="phone" />
          </div>
        </div>
      </div>

      <div className="bg-subtle">
        <div className="shell flex flex-wrap items-center gap-x-6 gap-y-1 py-3 max-sm:gap-x-3">
          <p className="mr-auto text-sm text-muted-foreground max-sm:w-full max-sm:pt-2">
            © {new Date().getFullYear()} {site.name}
          </p>
          <nav aria-label="Legal" className="flex gap-x-6 max-sm:mr-auto max-sm:gap-x-4">
            {legalNav.map((link) => (
              <Link key={link.href} href={link.href} className="inline-flex min-h-11 items-center rounded-chip text-sm text-muted-foreground hover:text-brand-text hover:underline">
                {link.label}
              </Link>
            ))}
          </nav>
          <LanguagePicker className="-mr-3 max-[22rem]:-ml-3" />
        </div>
      </div>
    </footer>
  );
}

/** `columns` puts the links in two columns, on every screen or only on a phone. They run from top to bottom. */
function FooterGroup({ title, links, columns }: { title: string; links: readonly FooterLink[]; columns?: "always" | "phone" }) {
  return (
    <nav aria-label={title}>
      <h2 className="text-sm leading-5 font-semibold">{title}</h2>
      <ul
        className={cn("mt-2 grid-flow-col auto-cols-fr gap-x-6", columns === "always" && "grid md:auto-cols-auto xl:gap-x-8", columns === "phone" && "max-md:grid")}
        style={columns && { gridTemplateRows: `repeat(${Math.ceil(links.length / 2)}, auto)` }}
      >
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
