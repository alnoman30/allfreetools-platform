/** The numbers of the reaction time test. */

export const ROUNDS = 5;
/** Nobody can see, decide and press this fast. It was a guess, and does not count. */
export const GUESS = 100;
/** The average of 1,469 people aged 18 to 65 in a lab, with the delay of screen and mouse still in it (Woods, 2015). */
export const LAB = 231;

export const average = (times: readonly number[]) => Math.round(times.reduce((sum, time) => sum + time, 0) / times.length);

/** Nobody should learn when the color comes, so each wait is of a different length. */
export const wait = () => 1500 + Math.random() * 3000;

/** The best average so far, as it was kept in the browser. */
export function readBest(text: string | null) {
  const value = Number(text);
  return Number.isFinite(value) && value >= GUESS && value < 10_000 ? value : undefined;
}

export function sayPace(time: number) {
  const apart = Math.abs(time - LAB);
  if (apart <= 15) return `That is about the average of a lab study, ${LAB} ms.`;
  return `That is ${apart} ms ${time < LAB ? "faster" : "slower"} than the average of a lab study, ${LAB} ms.`;
}
