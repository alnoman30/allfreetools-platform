/** Times in other places. Pure functions on top of the list that every browser brings along. */

import { fromSerial, toSerial, type Day } from "@/lib/time/calendar";

const DAY_MS = 86_400_000;
const formats = new Map<string, Intl.DateTimeFormat>();

function formatFor(zone: string) {
  let format = formats.get(zone);
  if (!format) {
    format = new Intl.DateTimeFormat("en-US", { timeZone: zone, hourCycle: "h23", era: "short", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" });
    formats.set(zone, format);
  }
  return format;
}

/** What the clock on the wall shows there, written as if it were UTC. */
function wallMs(ms: number, zone: string) {
  const at: Record<string, string> = {};
  for (const { type, value } of formatFor(zone).formatToParts(ms)) at[type] = value;
  const year = at.era === "BC" ? 1 - Number(at.year) : Number(at.year);
  return toSerial({ year, month: Number(at.month), day: Number(at.day) }) * DAY_MS + ((Number(at.hour) * 60 + Number(at.minute)) * 60 + Number(at.second)) * 1000;
}

/** How far ahead of UTC a place is at that moment, in milliseconds. */
export const offsetAt = (ms: number, zone: string) => wallMs(ms, zone) - Math.floor(ms / 1000) * 1000;

/** The date and the minutes after midnight there. */
export function wallAt(ms: number, zone: string): { day: Day; minutes: number } {
  const wall = wallMs(ms, zone);
  const serial = Math.floor(wall / DAY_MS);
  return { day: fromSerial(serial), minutes: Math.floor((wall - serial * DAY_MS) / 60_000) };
}

/**
 * The moment when the clocks in a place show this date and time. Twice a year that is not
 * simple: in spring an hour is missing, and in fall an hour comes two times.
 */
export function instantOf(day: Day, minutes: number, zone: string): { ms: number; change?: "missing" | "twice" } {
  const wall = toSerial(day) * DAY_MS + minutes * 60_000;
  const before = wall - offsetAt(wall - DAY_MS, zone);
  const after = wall - offsetAt(wall + DAY_MS, zone);
  const right = (ms: number) => wallMs(ms, zone) === wall;
  if (before === after) return { ms: before };
  if (right(before)) return { ms: before, change: right(after) ? "twice" : undefined };
  return right(after) ? { ms: after } : { ms: before, change: "missing" };
}

/** "GMT-5" or "GMT+5:30" */
export function writeOffset(ms: number, zone: string) {
  const minutes = Math.round(offsetAt(ms, zone) / 60_000);
  const size = Math.abs(minutes);
  return `GMT${minutes < 0 ? "-" : "+"}${Math.floor(size / 60)}${size % 60 ? `:${String(size % 60).padStart(2, "0")}` : ""}`;
}

/** Browsers still use some names that nobody writes any more. */
const today: Record<string, string> = { Calcutta: "Kolkata", Saigon: "Ho Chi Minh City", Katmandu: "Kathmandu", Rangoon: "Yangon", Kiev: "Kyiv", Faeroe: "Faroe", Godthab: "Nuuk", Asmera: "Asmara", Ponape: "Pohnpei", Truk: "Chuuk", "Ho Chi Minh": "Ho Chi Minh City" };

/** "New York", or "Knox, Indiana" */
export function cityOf(zone: string) {
  const [, second, third] = zone.replaceAll("_", " ").split("/");
  if (!second) return zone;
  const city = third ?? second;
  return third && second !== "Argentina" ? `${city}, ${second}` : (today[city] ?? city);
}

/** The ones that people ask for most in English. */
export const usualZones = [
  { zone: "America/New_York", name: "US Eastern, New York" },
  { zone: "America/Chicago", name: "US Central, Chicago" },
  { zone: "America/Denver", name: "US Mountain, Denver" },
  { zone: "America/Los_Angeles", name: "US Pacific, Los Angeles" },
  { zone: "UTC", name: "UTC" },
  { zone: "Europe/London", name: "UK, London" },
  { zone: "Europe/Berlin", name: "Central Europe, Berlin" },
  { zone: "Asia/Kolkata", name: "India, Kolkata" },
  { zone: "Asia/Manila", name: "Philippines, Manila" },
  { zone: "Asia/Tokyo", name: "Japan, Tokyo" },
  { zone: "Australia/Sydney", name: "Australia, Sydney" },
] as const;

/** Every place that the browser knows, by part of the world. */
export function listZones(): { region: string; zones: { zone: string; name: string }[] }[] {
  const groups = new Map<string, { zone: string; name: string }[]>();
  for (const zone of Intl.supportedValuesOf?.("timeZone") ?? []) {
    const region = zone.includes("/") ? zone.slice(0, zone.indexOf("/")) : undefined;
    if (!region || region === "Etc") continue;
    groups.set(region, [...(groups.get(region) ?? []), { zone, name: cityOf(zone) }]);
  }
  return [...groups].map(([region, zones]) => ({ region, zones: zones.sort((a, b) => a.name.localeCompare(b.name)) }));
}

export function isZone(zone: string) {
  try {
    formatFor(zone);
    return true;
  } catch {
    return false;
  }
}

/** The place of this device. */
export const ownZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";

