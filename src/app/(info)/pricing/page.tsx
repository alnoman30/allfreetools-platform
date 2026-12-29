import type { Metadata } from "next";

import { PlanPair, PlanTable } from "@/components/sections/free-or-pro";
import { proPrice } from "@/data/plans";

export const metadata: Metadata = {
  title: "Pricing",
  description: `What you get with Free and with Pro.${proPrice ? "" : " The Pro price is announced at launch."}`,
  alternates: { canonical: "/pricing/" },
};

export default function PricingPage() {
  return (
    <>
      <h1 className="section-title">Pricing</h1>
      <p className="mt-3 max-w-160 text-muted-foreground md:text-lead">
        Start with Free. Add Pro when files get bigger, or when you have a stack of them to get through.
        {!proPrice && " The price and the exact limits will be here before Pro opens."}
      </p>
      <PlanPair heading="h2" className="mt-8 lg:mt-12" />
      <h2 className="mt-16 text-h2 font-semibold lg:mt-24">Side by side</h2>
      <PlanTable className="mt-6 lg:mt-8" />
    </>
  );
}
