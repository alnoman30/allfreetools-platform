"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronRight, Menu, X } from "lucide-react";

import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { mainNav, site } from "@/config/site";

/** Full-height menu for phones and tablets. */
export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Open menu" className="-mr-2 text-foreground md:-mr-2.5 lg:hidden over-hero:text-primary-foreground over-hero:hover:bg-white/10">
          <Menu strokeWidth={1.75} />
        </Button>
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="inset-0 flex w-full max-w-none translate-x-0 translate-y-0 flex-col rounded-none p-0 shadow-none lg:hidden"
      >
        <DialogTitle className="sr-only">Menu</DialogTitle>
        <div className="shell flex h-15 shrink-0 items-center justify-between border-b md:h-19">
          <Link href="/" onClick={close} aria-label={`${site.name}, home`}>
            <Logo />
          </Link>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close menu" className="-mr-2 text-foreground md:-mr-2.5">
              <X strokeWidth={1.75} />
            </Button>
          </DialogClose>
        </div>
        <nav aria-label="Main" className="shell flex-1 overflow-y-auto">
          <ul>
            {mainNav.map((item) => (
              <li key={item.href} className="border-b">
                <Link href={item.href} onClick={close} className="flex h-16 items-center justify-between text-h3 font-semibold">
                  {item.label}
                  <ChevronRight aria-hidden className="size-5 text-tertiary" strokeWidth={1.75} />
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="shell grid shrink-0 gap-3 py-5">
          <Button asChild>
            <Link href="/tools/" onClick={close}>
              Get started
            </Link>
          </Button>
          <Button asChild variant="outline">
            <Link href="/sign-in/" onClick={close}>
              Sign in
            </Link>
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
