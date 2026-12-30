"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { mainNav } from "@/config/site";
import { cn } from "@/lib/utils";

export function MainNav() {
  const pathname = usePathname();

  return (
    <nav aria-label="Main" className="max-lg:hidden">
      <ul className="flex gap-2">
        {mainNav.map((item) => {
          const active = !item.href.includes("#") && pathname.startsWith(item.href);
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? (pathname === item.href ? "page" : "true") : undefined}
                className={cn(
                  "relative flex h-11 items-center rounded-control px-3 leading-5 font-medium transition-colors duration-120 hover:bg-accent hover:text-brand-text over-hero:text-primary-foreground over-hero:hover:bg-white/10",
                  active && "text-brand-text after:absolute after:inset-x-3 after:-bottom-4.25 after:h-0.5 after:bg-brand-text",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
