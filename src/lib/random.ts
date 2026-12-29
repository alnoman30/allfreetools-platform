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
