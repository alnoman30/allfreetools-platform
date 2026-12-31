import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage } from "@/components/layout/info-page";
import { contactEmail } from "@/config/site";

export const metadata: Metadata = {
  title: "Contact",
  alternates: { canonical: "/contact/" },
  // Without an address there is nothing here to find in a search engine yet.
  robots: contactEmail ? undefined : { index: false, follow: true },
};

export default function Page() {
  return (
    <InfoPage title="Contact">
      {contactEmail ? (
        <p>
          Write to <a href={`mailto:${contactEmail}`}>{contactEmail}</a>. Tell us which tool you used, what you expected and what happened instead. That helps
          us find it.
        </p>
      ) : (
        <p>The contact address is not set up yet. It will be on this page before launch.</p>
      )}
      <p>
        Many answers are already on the <Link href="/help/">help page</Link>. Looking for a tool? <Link href="/tools/">See all tools</Link>
      </p>
    </InfoPage>
  );
}
