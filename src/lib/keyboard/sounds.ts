import { playSound } from "@/lib/sound";

/** A key that goes down, and comes up again: worked out from numbers, so there is no download and no licence. */
function knock(rate: number, { length, body, click, tone, dull }: { length: number; body: number; click: number; tone: number; dull: number }) {
  const data = new Float32Array(Math.round(length * rate));
  let seed = 7;
  let soft = 0;
  for (let i = 0; i < data.length; i++) {
    const t = i / rate;
    seed = (seed * 16807) % 2147483647;
    // Noise with the sharp part taken off, as plastic on plastic has it.
    soft += (seed / 1073741824 - 1 - soft) * dull;
    data[i] = Math.sin(2 * Math.PI * tone * t * (1 - t * 2)) * Math.exp(-t / 0.016) * body + soft * Math.exp(-t / 0.005) * click;
    data[i] *= Math.min(1, t * 2500);
  }
  return data;
}

/** Large keys sound lower. */
export function keyDown(width: number) {
  playSound("key-down", (rate) => knock(rate, { length: 0.12, body: 0.3, click: 0.55, tone: 210, dull: 0.35 }), { volume: 0.55, speed: width >= 4 ? 0.68 : width >= 1.5 ? 0.85 : 0.98 + Math.random() * 0.06 });
}

export function keyUp(width: number) {
  playSound("key-up", (rate) => knock(rate, { length: 0.08, body: 0.08, click: 0.4, tone: 420, dull: 0.5 }), { volume: 0.3, speed: width >= 4 ? 0.75 : 1 });
}
