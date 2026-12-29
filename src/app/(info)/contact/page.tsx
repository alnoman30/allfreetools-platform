import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage } from "@/components/layout/info-page";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact/" },
  // Remove this line once the page has real content.
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <InfoPage title="Contact">
      <p>The contact address is not set up yet. It will be on this page before launch.</p>
      <p>
        Looking for a tool instead? <Link href="/tools/">See all tools</Link>
      </p>
    </InfoPage>
  );
}
