import type { Metadata } from "next";

import { AllTools } from "@/components/sections/all-tools";
import { ExploreCategories } from "@/components/sections/explore-categories";
import { FileSteps } from "@/components/sections/file-steps";
import { FreeOrPro } from "@/components/sections/free-or-pro";
import { Hero } from "@/components/sections/hero";
import { PopularTools } from "@/components/sections/popular-tools";
import { RecentlyUsed } from "@/components/sections/recently-used";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <ExploreCategories />
      <PopularTools />
      <RecentlyUsed />
      <AllTools />
      <FreeOrPro />
      <FileSteps />
    </>
  );
}
