export const site = {
  /** Change it here and it changes across the site. */
  name: "AllFreeTools",
  title: "Everything You Need. One Simple Platform.",
  description: "Convert, edit, optimize and manage your files with powerful online tools.",
  /** Set NEXT_PUBLIC_SITE_URL in production so canonical links and the sitemap are right. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

/**
 * What the questions on a tool page say about tools that run on our servers, such as "2 hours".
 * `null` means "not decided yet" and is shown as such. Only put a value here
 * once the server really enforces it.
 */
export const fileHandling: { deletedAfter: string | null; kept: string | null } = {
  deletedAfter: null,
  kept: null,
};

/**
 * Where the newsletter form in the footer sends an address: a POST with `{ "email": "…" }`.
 * Any 2xx answer means that a confirmation email is on its way. Empty until an email
 * service is connected, and then the form says that the newsletter is not open yet.
 */
export const newsletterUrl = process.env.NEXT_PUBLIC_NEWSLETTER_URL || null;

/** Where people can write to. Empty until there is an address, and then the contact page says so. */
export const contactEmail = process.env.NEXT_PUBLIC_CONTACT_EMAIL || null;

export const companyNav = [
  { label: "Pricing", href: "/pricing/" },
  { label: "About", href: "/about/" },
  { label: "Blog", href: "/blog/" },
  { label: "Help", href: "/help/" },
  { label: "Contact", href: "/contact/" },
] as const;

export const legalNav = [
  { label: "Privacy Policy", href: "/privacy/" },
  { label: "Terms of Service", href: "/terms/" },
] as const;
