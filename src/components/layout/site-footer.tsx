import Link from "next/link";

import { Logo } from "@/components/brand/logo";
import { companyNav, legalNav, site } from "@/config/site";
import { categories } from "@/data/categories";
import { categoryHref, featuredTools, toolHref } from "@/lib/tools";
import { cn } from "@/lib/utils";

interface FooterLink {
  label: string;
  href: string;
}

const categoryLinks = categories.map((category) => ({ label: category.name, href: categoryHref(category.slug) }));
const toolLinks = featuredTools.slice(0, 6).map((tool) => ({ label: tool.name, href: toolHref(tool) }));

export function SiteFooter() {
  return (
    <footer className="on-brand bg-brand-deep text-primary-foreground">
      <div className="shell pt-12 pb-8 md:pt-14 lg:pt-18">
        <div className="flex flex-col gap-10 lg:flex-row lg:gap-10 xl:gap-16">
          <div className="lg:w-55 xl:w-65">
            <Logo onBrand />
            <p className="mt-4 max-w-75 text-sm text-on-brand-muted lg:max-w-60">
              Online tools for files, text and numbers. Pick one, use it, get on with your day.
            </p>
          </div>
          <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-10 md:flex md:justify-between md:gap-8">
            <FooterGroup title="Categories" links={categoryLinks} className="col-span-2" listClassName="grid grid-flow-col grid-rows-6 max-md:auto-cols-fr md:gap-x-6 xl:gap-x-10" />
            <FooterGroup title="Popular tools" links={toolLinks} />
            <div className="flex flex-col gap-8 lg:contents">
              <FooterGroup title="Company" links={companyNav} />
              <FooterGroup title="Legal" links={legalNav} />
            </div>
          </div>
        </div>
        <p className="mt-12 border-t border-brand-line/60 pt-6 text-sm text-on-brand-muted lg:mt-16">
          © {new Date().getFullYear()} {site.name} (working name)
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
            <Link href={link.href} className="inline-flex min-h-8 items-center rounded-chip text-sm hover:underline">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
