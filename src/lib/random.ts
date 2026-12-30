/**
 * Fair random picks for every tool that needs luck. They come from the browser's
 * cryptographic generator, not from Math.random, which can be predicted.
 */

/** Zeros and ones, each as likely as the other. */
export function randomBits(count: number): Uint8Array {
  const bytes = new Uint8Array(Math.ceil(count / 8));
  // The browser hands out at most 65,536 bytes at a time.
  for (let at = 0; at < bytes.length; at += 65_536) crypto.getRandomValues(bytes.subarray(at, at + 65_536));
  return Uint8Array.from({ length: count }, (_, index) => (bytes[index >> 3] >> (index & 7)) & 1);
}

/** A whole number from 0 up to, but not including, the limit. Every number is equally likely. */
export function randomBelow(limit: number): number {
  const range = 2 ** 32;
  // The last few values would favor the small numbers, so they are drawn again.
  const end = range - (range % limit);
  const draw = new Uint32Array(1);
  do crypto.getRandomValues(draw);
  while (draw[0] >= end);
  return draw[0] % limit;
}
