import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage } from "@/components/layout/info-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  alternates: { canonical: "/privacy/" },
  // Remove this line once the page has real content.
  robots: { index: false, follow: true },
};

export default function Page() {
  return (
    <InfoPage title="Privacy Policy">
      <p>
        The privacy policy has not been written yet. It will say what we collect, why, and for how long, and it will be here before the first
        tool opens.
      </p>
      <p>
        Until then no tool uploads files. Your list of recent tools is saved only in your browser, and you can clear it on the{" "}
        <Link href="/">homepage</Link>.
      </p>
    </InfoPage>
  );
}
