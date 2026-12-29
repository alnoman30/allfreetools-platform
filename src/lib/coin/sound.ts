"use client";

import { useSyncExternalStore } from "react";

import { makeSound, type SoundName } from "./samples";

/** Sound is on until someone turns it off. The choice is kept in this browser. */
const KEY = "coin-sound";
const listeners = new Set<() => void>();
let on: boolean | undefined;

function isOn() {
  if (on === undefined) {
    try {
      on = localStorage.getItem(KEY) !== "off";
    } catch {
      on = true;
    }
  }
  return on;
}

export function useSound() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    isOn,
    () => true,
  );
}

export function setSound(next: boolean) {
  on = next;
  try {
    if (next) localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, "off");
  } catch {
    // Storage can be blocked. The choice then holds until the page is closed.
  }
  if (output) output.volume.gain.value = next ? 1 : 0;
  listeners.forEach((listener) => listener());
}

let output: { context: AudioContext; volume: GainNode; sounds: Map<SoundName, AudioBuffer> } | undefined;

function open() {
  if (!output) {
    const context = new AudioContext();
    const volume = context.createGain();
    volume.connect(context.destination);
    output = { context, volume, sounds: new Map() };
  }
  // Browsers keep sound asleep until the visitor clicks something.
  if (output.context.state !== "running") void output.context.resume();
  return output;
}

/** Plays a sound after a number of seconds. Call it from a click or a key press. */
export function play(name: SoundName, { after = 0, volume = 1, speed = 1 } = {}) {
  if (!isOn()) return;
  try {
    const { context, volume: out, sounds } = open();
    out.gain.value = 1;
    let buffer = sounds.get(name);
    if (!buffer) {
      const data = makeSound(name, context.sampleRate);
      buffer = context.createBuffer(1, data.length, context.sampleRate);
      buffer.copyToChannel(data, 0);
      sounds.set(name, buffer);
    }
    const source = context.createBufferSource();
    source.buffer = buffer;
    source.playbackRate.value = speed;
    const level = context.createGain();
    level.gain.value = volume;
    source.connect(level).connect(out);
    source.start(context.currentTime + after);
  } catch {
    // No sound on this device. The coin works without it.
  }
}
