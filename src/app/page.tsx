import type { Metadata } from "next";

import { ExploreCategories } from "@/components/sections/explore-categories";
import { FileSteps } from "@/components/sections/file-steps";
import { FreeOrPro } from "@/components/sections/free-or-pro";
import { Hero } from "@/components/sections/hero";
import { PopularTools } from "@/components/sections/popular-tools";
import { RecentlyUsed } from "@/components/sections/recently-used";
import { Spotlights } from "@/components/sections/spotlights";
import { StartNow } from "@/components/sections/start-now";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <Hero />
      <RecentlyUsed />
      <PopularTools />
      <Spotlights />
      <ExploreCategories />
      <FreeOrPro />
      <FileSteps />
      <StartNow />
    </>
  );
}
