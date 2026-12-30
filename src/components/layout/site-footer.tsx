import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { NewsletterForm } from "@/components/layout/newsletter-form";
import { companyNav, legalNav, site } from "@/config/site";
import { categoriesWithCount, categoryHref, liveTools, toolHref } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface FooterLink {
  label: string;
  href: string;
}

const categoryLinks = categoriesWithCount.map((category) => ({ label: category.name, href: categoryHref(category.slug) }));
const toolLinks = liveTools.slice(0, 6).map((tool) => ({ label: tool.name, href: toolHref(tool) }));

export function SiteFooter() {
  return (
    <footer className="on-brand bg-brand-deep text-primary-foreground">
      <div className="shell pt-12 pb-8 md:pt-14 lg:pt-18">
        <div className="flex flex-col gap-10 lg:flex-row lg:gap-10 xl:gap-16">
          <div className="grid gap-9 md:grid-cols-2 md:gap-10 lg:block lg:w-60 lg:shrink-0 xl:w-75">
            <div>
              <Logo onBrand />
              <p className="mt-4 max-w-75 text-sm text-on-brand-muted lg:max-w-60">
                Online tools for files, text and numbers. Pick one, use it, get on with your day.
              </p>
            </div>
            <NewsletterForm className="lg:mt-9" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-3 xl:grid-cols-4">
            <FooterGroup
              title="Categories"
              links={categoryLinks}
              className="col-span-full"
              listClassName="grid auto-cols-fr grid-flow-col grid-rows-[repeat(12,auto)] gap-x-6 md:grid-rows-[repeat(8,auto)] xl:grid-rows-[repeat(6,auto)]"
            />
            <FooterGroup
              title="Popular tools"
              links={toolLinks}
              className="max-md:row-span-2 xl:col-span-2"
              listClassName="xl:grid xl:auto-cols-fr xl:grid-flow-col xl:grid-rows-3 xl:gap-x-6"
            />
            <FooterGroup title="Company" links={companyNav} />
            <FooterGroup title="Legal" links={legalNav} />
          </div>
        </div>
        <p className="mt-12 border-t border-brand-line/60 pt-6 text-sm text-on-brand-muted lg:mt-16">
          © {new Date().getFullYear()} {site.name}
        </p>
      </div>
    </footer>
  );
}

function FooterGroup({
  title,
  links,
  className,
  listClassName,
}: {
  title: string;
  links: readonly FooterLink[];
  className?: string;
  listClassName?: string;
}) {
  return (
    <nav aria-label={title} className={className}>
      <h2 className="text-sm leading-4.5 font-medium text-on-brand-muted">{title}</h2>
      <ul className={cn("mt-1.5", listClassName)}>
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="inline-flex min-h-8 items-center rounded-chip py-1 text-sm leading-5 hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
