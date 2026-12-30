/**
 * Promises made on the homepage. The backend must keep each of them before
 * launch: live progress, preview before saving, automatic deletion, and the
 * time limit on every tool page.
 */
export const fileSteps: readonly { icon: string; title: string; body: string }[] = [
  { icon: "/icons/steps/upload.svg", title: "You upload", body: "Your file travels to us over a secure HTTPS connection." },
  { icon: "/icons/steps/process.svg", title: "We process it", body: "Built for speed, with live progress so you know where it stands." },
  { icon: "/icons/steps/check.svg", title: "You check and save", body: "Preview the result first, then save it in the quality you want." },
  { icon: "/icons/steps/delete.svg", title: "We delete it", body: "Files are removed automatically. The time limit is on every tool page." },
];
