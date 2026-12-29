import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SmoothScroll } from "@/components/layout/smooth-scroll";
import { SearchProvider } from "@/components/search/search-provider";
import { site } from "@/config/site";

import "./globals.css";

const archivo = localFont({
  src: "./fonts/archivo.woff2",
  weight: "100 900",
  variable: "--font-archivo",
  display: "swap",
});

/** Used by format chips, plan badges and key caps only. */
const archivoNarrow = localFont({
  src: "./fonts/archivo-narrow.woff2",
  weight: "400 700",
  variable: "--font-archivo-narrow",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.name}: ${site.title}`, template: `%s | ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, title: site.title, description: site.description },
};

export const viewport: Viewport = {
  themeColor: "#004b49",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${archivoNarrow.variable}`}>
      <body className="flex min-h-dvh flex-col">
        <SmoothScroll />
        <SearchProvider>
          <a
            href="#main"
            className="sr-only z-50 rounded-control bg-background px-5 py-3 font-medium shadow-overlay focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Skip to main content
          </a>
          <SiteHeader />
          <main id="main" tabIndex={-1} className="flex-1 outline-none">
            {children}
          </main>
          <SiteFooter />
        </SearchProvider>
      </body>
    </html>
  );
}
