import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage } from "@/components/layout/info-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  alternates: { canonical: "/terms/" },
  // Remove this line once the page has real content.
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <InfoPage title="Terms of Service">
      <p>The terms have not been written yet. They will be here before the first tool opens.</p>
      <p>
        <Link href="/tools/">See all tools</Link>
      </p>
    </InfoPage>
  );
}
