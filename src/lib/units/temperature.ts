import { readNumber, writeEntry, type Decimals } from "./number";

export type Scale = "c" | "f";

/** Nothing is colder than this. */
export const COLDEST = -273.15;
const MAX = 1e9;

// Rounded, because 37 x 1.8 is 66.60000000000001 to a computer.
const clean = (value: number, decimals = 9) => Number(Number(value.toFixed(decimals)).toPrecision(decimals + 3));

export const toFahrenheit = (celsius: number) => clean(celsius * 1.8 + 32);
/** Keeps two more digits, so 95.6 °F is 95.6 again on the way back. */
export const toCelsius = (fahrenheit: number) => clean((fahrenheit - 32) / 1.8, 12);
export const toKelvin = (celsius: number) => clean(celsius + 273.15);

/** A temperature in Celsius, on one of the scales. */
export const onScale = (celsius: number, scale: Scale) => (scale === "c" ? clean(celsius) : toFahrenheit(celsius));
export const fromScale = (value: number, scale: Scale) => (scale === "c" ? value : toCelsius(value));

export type TemperatureReading =
  | { celsius: number; problem?: undefined }
  /** Nothing typed yet, so nothing to complain about either. */
  | { celsius?: undefined; problem?: string };

/** Reads one of the two boxes. A scale that was typed along (98.6 F, 300 K) wins over the box. */
export function readTemperature(text: string, box: Scale): TemperatureReading {
  const typed = text.trim().replace(/^minus\s*/i, "-");
  // A minus alone is the start of a number.
  if (!typed || /^[-−–+]$/.test(typed)) return {};
  const [, amount, letter = box] = /^(.*?)\s*(?:°|º|degrees?|deg\.?)?\s*(c|f|k|celsius|centigrade|fahrenheit|kelvins?)?\s*(?:°|º)?$/i.exec(typed) ?? [];
  const value = readNumber(amount ?? "");
  if (value === undefined) return { problem: "Type a number, such as 20 or -4.5." };
  const scale = letter[0].toLowerCase();
  const celsius = scale === "k" ? clean(value - 273.15) : scale === "f" ? toCelsius(value) : value;
  if (celsius < COLDEST) return { problem: `Nothing is colder than ${box === "c" ? "-273.15 °C" : "-459.67 °F"}.` };
  if (celsius > MAX) return { problem: "That number is too large for this page." };
  return { celsius };
}

/** The answer. "Auto" shows up to two decimals, more would only be noise. */
export function writeDegrees(value: number, decimals: Decimals = "auto") {
  const digits = decimals === "auto" ? 2 : Number(decimals);
  // Adding zero turns -0 into 0.
  const rounded = Number(value.toFixed(digits)) + 0;
  return rounded.toLocaleString("en-US", { minimumFractionDigits: decimals === "auto" ? 0 : digits, maximumFractionDigits: digits });
}

export const symbol: Record<Scale, string> = { c: "°C", f: "°F" };
export const scaleName: Record<Scale, string> = { c: "Celsius", f: "Fahrenheit" };

/** The closest step on a dial. Right between two steps it says both, such as "325 to 350". */
function closest(value: number, step: number, from = 0, label = (at: number) => String(at)) {
  const at = (value - from) / step;
  const below = Math.floor(at);
  const part = at - below;
  if (Math.abs(part - 0.5) < 0.05) return `${label(from + below * step)} to ${label(from + (below + 1) * step)}`;
  return label(from + Math.round(at) * step);
}

/** Gas mark 1 is 275 °F, and every mark up to 9 is 25 °F more. */
function gasMark(fahrenheit: number) {
  if (fahrenheit < 262.5) return fahrenheit < 237.5 ? "1/4" : "1/2";
  return closest(Math.min(475, Math.max(275, fahrenheit)), 25, 275, (at) => String((at - 250) / 25));
}

/**
 * What to set an oven to. American dials go in steps of 25 °F, most others in steps of
 * 10 °C. Ovens with a fan run 25 °F or 20 °C lower. Undefined for anything that is not
 * an oven temperature.
 */
export function ovenDial(celsius: number, dial: Scale) {
  const fahrenheit = toFahrenheit(celsius);
  if (fahrenheit < 200 || fahrenheit > 550) return undefined;
  const [value, step, less] = dial === "f" ? [fahrenheit, 25, 25] : [celsius, 10, 20];
  return { dial: `${closest(value, step)} ${symbol[dial]}`, fan: `${closest(value - less, step)} ${symbol[dial]}`, gas: gasMark(fahrenheit) };
}

export interface TemperatureEntry {
  box: Scale;
  text: string;
}

/** The temperature as the end of a link, such as #37c. */
export function temperatureToHash(celsius: number, scale: Scale) {
  return `#${writeEntry(onScale(celsius, scale)).replaceAll(",", "")}${scale}`;
}

/** Links can hold anything, so only a temperature gets through. */
export function temperatureFromHash(hash: string): TemperatureEntry | undefined {
  const [, amount, scale] = /^#(-?\d+(?:\.\d+)?)(c|f)$/.exec(hash) ?? [];
  if (!amount) return undefined;
  const box = scale as Scale;
  return readTemperature(amount, box).celsius === undefined ? undefined : { box, text: writeEntry(Number(amount)) };
}
