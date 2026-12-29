import type { IconName } from "@/lib/icons";

/**
 * Promises made on the homepage. The backend must keep each of them before
 * launch: live progress, preview before saving, automatic deletion, and the
 * time limit on every tool page.
 */
export const fileSteps: readonly { icon: IconName; title: string; body: string }[] = [
  { icon: "lock", title: "You upload", body: "Your file travels to us over a secure HTTPS connection." },
  { icon: "zap", title: "We process it", body: "Built for speed, with live progress so you know where it stands." },
  { icon: "badge-check", title: "You check and save", body: "Preview the result first, then save it in the quality you want." },
  { icon: "trash-2", title: "We delete it", body: "Files are removed automatically. The time limit is on every tool page." },
];
