import type { Metadata } from "next";

import { PlanCards } from "@/components/sections/free-or-pro";

export const metadata: Metadata = {
  title: "Pricing",
  description: "What you get with Free and with Pro. The Pro price is announced at launch.",
  alternates: { canonical: "/pricing/" },
};

export default function PricingPage() {
  return (
    <>
      <h1 className="section-title">Pricing</h1>
      <p className="mt-3 max-w-160 text-muted-foreground md:text-lead">
        Start free. Move to Pro when files get bigger, or when you have a stack of them to get through. The price and the exact limits will be
        here before Pro opens.
      </p>
      <PlanCards heading="h2" className="mt-8 max-w-230 lg:mt-12" />
    </>
  );
}
