import type { Below } from "./grid-2048";

export type Mood = "yes" | "maybe" | "no";

/** Written for this page. Half of them say yes, as people like it from a ball. */
export const answers: readonly { text: string; mood: Mood }[] = [
  ...["Yes, go for it", "Absolutely", "The odds like you", "That is a yes", "I would bet on it", "Sure, why not", "Yes, and soon", "Count on it", "It looks bright", "Yes, but be nice"].map((text) => ({ text, mood: "yes" as const })),
  ...["Sleep on it", "Could go either way", "Too early to say", "Ask a friend first", "Try a coin instead"].map((text) => ({ text, mood: "maybe" as const })),
  ...["Not this time", "Better not", "The odds say no", "No, and that is fine", "I would skip it"].map((text) => ({ text, mood: "no" as const })),
];

export const ask = (below: Below) => answers[below(answers.length)];
