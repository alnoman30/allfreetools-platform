/** What ads cost and bring. CPM is the price of 1,000 impressions. */

export const cpmOf = (cost: number, impressions: number) => (cost / impressions) * 1000;
export const costOf = (cpm: number, impressions: number) => (cpm * impressions) / 1000;
/** Nobody can buy a part of an impression. The small addition undoes the rounding of the computer. */
export const impressionsOf = (cost: number, cpm: number) => Math.floor((cost / cpm) * 1000 + 1e-6);

const count = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
export const writeCount = (value: number) => count.format(value);

const small = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumSignificantDigits: 2 });
const cents = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
/** Clicks can cost less than a cent, so small prices get more digits. */
export const writePrice = (value: number) => (value > 0 && value < 0.1 ? small.format(value) : cents.format(value));

/** 250K, for the head of a table. */
export const writeShort = (value: number) => (value >= 1e6 ? `${value / 1e6}M` : value >= 1e3 ? `${value / 1e3}K` : String(value));

/** All of 1,000 places, mixed, and always in the same way. */
const mixed = (() => {
  const places = Array.from({ length: 1000 }, (_, index) => index);
  let seed = 7;
  for (let at = 999; at > 0; at--) {
    seed = (seed * 48_271) % 2_147_483_647;
    const other = seed % (at + 1);
    [places[at], places[other]] = [places[other], places[at]];
  }
  return places;
})();
export const spread = (many: number) => mixed.slice(0, many);
