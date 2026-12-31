import { playSound, type PlayOptions } from "@/lib/sound";

/** The sounds of the games, worked out from numbers like the ones of the coin: no download and no licence. */

/** A wooden bar that is struck once: a short, warm note with a bright start. */
function bar(data: Float32Array, rate: number, at: number, pitch: number, gain: number, decay: number) {
  const start = Math.round(at * rate);
  for (const [ratio, loud, long] of [
    [1, 1, 1],
    [3.93, 0.28, 0.3],
    [9.2, 0.08, 0.12],
  ] as const) {
    const end = Math.min(data.length, start + Math.round(decay * long * 7 * rate));
    for (let i = start; i < end; i++) {
      const t = (i - start) / rate;
      data[i] += Math.sin(2 * Math.PI * pitch * ratio * t) * Math.exp(-t / (decay * long)) * Math.min(1, t * 700) * gain * loud;
    }
  }
}

const notes: Record<string, { length: number; bars: readonly (readonly [at: number, pitch: number, gain: number, decay: number])[] }> = {
  /** Something is put down, or slides. */
  tap: { length: 0.2, bars: [[0, 330, 0.16, 0.024]] },
  /** The pointer of a wheel passes a pin. */
  tick: { length: 0.09, bars: [[0, 880, 0.12, 0.007], [0, 1760, 0.05, 0.004]] },
  /** The computer puts something down. */
  answer: { length: 0.2, bars: [[0, 247, 0.16, 0.026]] },
  /** Two tiles join. The game plays it higher for larger numbers. */
  join: { length: 0.7, bars: [[0, 392, 0.2, 0.085]] },
  eat: { length: 0.6, bars: [[0, 523, 0.17, 0.05], [0.065, 784, 0.19, 0.075]] },
  win: { length: 1.6, bars: [[0, 523, 0.17, 0.12], [0.1, 659, 0.17, 0.12], [0.2, 784, 0.17, 0.12], [0.3, 1047, 0.2, 0.22]] },
  draw: { length: 0.8, bars: [[0, 392, 0.16, 0.09], [0.13, 392, 0.14, 0.11]] },
  lose: { length: 1.1, bars: [[0, 330, 0.19, 0.11], [0.15, 262, 0.19, 0.12], [0.3, 196, 0.2, 0.18]] },
  /** The ball rolls about in the hand. */
  shake: { length: 0.9, bars: [[0, 131, 0.2, 0.03], [0.13, 156, 0.2, 0.03], [0.27, 123, 0.2, 0.03], [0.41, 147, 0.17, 0.03], [0.55, 117, 0.14, 0.04]] },
};

export type GameSound = "tap" | "tick" | "answer" | "join" | "eat" | "win" | "draw" | "lose" | "shake";

export function play(name: GameSound, options?: PlayOptions) {
  const { length, bars } = notes[name];
  playSound(
    `game-${name}`,
    (rate) => {
      const data = new Float32Array(Math.round(length * rate));
      for (const [at, pitch, gain, decay] of bars) bar(data, rate, at, pitch, gain, decay);
      return data;
    },
    options,
  );
}
