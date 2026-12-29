import type { Metadata } from "next";
import Link from "next/link";

import { InfoPage } from "@/components/layout/info-page";

export const metadata: Metadata = {
  title: "About",
  alternates: { canonical: "/about/" },
  description: "One place for everyday file, text and number tools.",
};

export default function Page() {
  return (
    <InfoPage title="About">
      <p>
        This is one place for everyday file, text and number tools. Each tool does one job and has its own page, so you can open it, use it
        and get on with your day.
      </p>
      <p>
        Every tool page has a label that says where the work happens, whether your file is uploaded and when it is deleted.
      </p>
      <p>
        The site is still being built. The pages are here, and the tools are being connected one by one. <Link href="/tools/">See all tools</Link>
      </p>
    </InfoPage>
  );
}
