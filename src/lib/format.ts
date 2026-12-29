import type { Tool } from "@/data/types";

export function formatBytes(bytes: number) {
  if (bytes < 1000) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes;
  let unit = -1;
  while (value >= 1000 && unit < units.length - 1) {
    value /= 1000;
    unit++;
  }
  return `${value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

const list = new Intl.ListFormat("en", { type: "conjunction" });

/** "JPG, PNG, and WEBP", for the line under the drop area. */
export function acceptedFormats(tool: Tool) {
  if (tool.accepts.includes("*")) return "any file";
  return list.format(tool.accepts.filter((ext) => ext !== "jpeg").map((ext) => ext.toUpperCase()));
}

/** Value for the `accept` attribute of a file input. */
export function acceptAttribute(tool: Tool) {
  return tool.accepts.includes("*") ? undefined : tool.accepts.map((ext) => `.${ext}`).join(",");
}

/** "a PDF", "an image", "an MP4". */
export function withArticle(label: string) {
  const isAcronym = label === label.toUpperCase();
  const vowelSound = isAcronym ? /^[AEFHILMNORSX8]/ : /^[AEIOU]/i;
  const text = isAcronym ? label : label.toLowerCase();
  return `${vowelSound.test(label) ? "an" : "a"} ${text}`;
}
