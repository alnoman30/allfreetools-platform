import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage } from "@/components/layout/info-page";

export const metadata: Metadata = {
  title: "Sign in",
  alternates: { canonical: "/sign-in/" },
  // Remove this line once the page has real content.
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <InfoPage title="Sign in">
      <p>Accounts are not open yet. You do not need one to look around.</p>
      <p>
        <Link href="/tools/">See all tools</Link>
      </p>
    </InfoPage>
  );
}
