import { playSound, type PlayOptions } from "@/lib/sound";

import { makeSound, type SoundName } from "./samples";

export const play = (name: SoundName, options?: PlayOptions) => playSound(`coin-${name}`, (rate) => makeSound(name, rate), options);
