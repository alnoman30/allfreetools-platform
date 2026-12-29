/** Same order on both plans, so the cards compare line by line. */
export const planRows = [
  { label: "Tools", free: "Tools marked Free", pro: "Free and Pro tools" },
  { label: "File size", free: "Standard limit", pro: "Higher limit" },
  { label: "Daily use", free: "Standard limit", pro: "Higher limit" },
  { label: "Batch processing", free: null, pro: "Included" },
  { label: "Processing queue", free: "Standard", pro: "Priority where supported" },
  { label: "Advanced options", free: null, pro: "Included" },
] as const;
