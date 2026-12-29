/**
 * The sounds of the coin, worked out from numbers instead of played from a file: no
 * download and no licence. A thin metal disc rings at a few fixed pitches at once, and
 * those proportions are what makes it sound like a coin and not like a bell.
 */

/** [pitch compared to the lowest, loudness, how long it rings compared to the lowest] */
const PARTIALS = [
  [1, 1, 1],
  [1.73, 0.55, 0.66],
  [2.33, 0.45, 0.5],
  [3.91, 0.2, 0.28],
  [4.11, 0.16, 0.24],
] as const;

interface Ring {
  at: number;
  pitch: number;
  gain: number;
  /** Seconds until the ring has faded to about a third. */
  decay: number;
  /** Turns per second. The ring swells and fades as the coin spins. */
  spin?: number;
}

function ring(data: Float32Array, rate: number, { at, pitch, gain, decay, spin = 0 }: Ring) {
  const start = Math.round(at * rate);
  for (const [ratio, loud, long] of PARTIALS) {
    const step = (2 * Math.PI * pitch * ratio) / rate;
    const fade = decay * long;
    const end = Math.min(data.length, start + Math.round(fade * 7 * rate));
    for (let i = Math.max(0, start); i < end; i++) {
      const t = (i - start) / rate;
      // The first millisecond rises, so there is no click.
      const swell = spin ? 0.62 + 0.38 * Math.cos(2 * Math.PI * spin * 2 * t) : 1;
      data[i] += Math.sin(step * (i - start)) * Math.exp(-t / fade) * Math.min(1, t * 1000) * gain * loud * swell;
    }
  }
}

/** The dull part of a hit: the table under the coin, or the thumb. */
function knock(data: Float32Array, rate: number, at: number, gain: number, pitch: number, length: number) {
  const start = Math.round(at * rate);
  let noise = 0;
  let seed = 1234567 + start;
  for (let i = start; i < Math.min(data.length, start + Math.round(length * 6 * rate)); i++) {
    const t = (i - start) / rate;
    seed = (seed * 16807) % 2147483647;
    // A soft low-pass keeps the hiss out.
    noise += ((seed / 1073741823.5 - 1) - noise) * 0.18;
    data[i] += (Math.sin(2 * Math.PI * pitch * t) * 0.8 + noise * 1.4) * Math.exp(-t / length) * Math.min(1, t * 2000) * gain;
  }
}

export type SoundName = "toss" | "land" | "win";

/** Seconds after the first touch at which the coin hits the table again. */
export const BOUNCES = [0, 0.24, 0.38] as const;

export function makeSound(name: SoundName, rate: number): Float32Array<ArrayBuffer> {
  const data = new Float32Array(Math.round(rate * { toss: 1.3, land: 0.9, win: 1.6 }[name]));
  if (name === "toss") {
    knock(data, rate, 0, 0.16, 320, 0.006);
    ring(data, rate, { at: 0.004, pitch: 2950, gain: 0.17, decay: 0.34, spin: 6 });
  }
  if (name === "land") {
    BOUNCES.forEach((at, index) => {
      const gain = [1, 0.5, 0.26][index];
      knock(data, rate, at, 0.36 * gain, 170 + index * 25, 0.016);
      ring(data, rate, { at, pitch: 2520 + index * 60, gain: 0.2 * gain, decay: 0.085 - index * 0.015 });
    });
    // It rattles to a stop.
    [0.45, 0.5, 0.54, 0.572, 0.598].forEach((at, index) => ring(data, rate, { at, pitch: 2650 + index * 30, gain: 0.04 * 0.78 ** index, decay: 0.03 }));
  }
  if (name === "win") {
    // Four rising notes, one for each part of the tail that opens.
    [784, 988, 1175, 1568].forEach((pitch, index) => ring(data, rate, { at: index * 0.1, pitch, gain: 0.1, decay: index === 3 ? 0.3 : 0.14 }));
  }
  return data;
}
