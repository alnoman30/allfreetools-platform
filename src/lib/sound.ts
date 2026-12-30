"use client";

import { useSyncExternalStore } from "react";

/** Sound is on until someone turns it off, for all tools at once. The choice is kept in this browser. */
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

let output: { context: AudioContext; volume: GainNode; sounds: Map<string, AudioBuffer> } | undefined;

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

/** Works out the samples of a sound, for a number of samples per second. */
export type MakeSound = (rate: number) => Float32Array<ArrayBuffer>;

export interface PlayOptions {
  /** Seconds to wait. */
  after?: number;
  volume?: number;
  /** 2 is twice as fast and an octave higher. */
  speed?: number;
}

/** Plays a sound that is made once and then kept under its name. Call it from a click or a key press. */
export function playSound(name: string, make: MakeSound, { after = 0, volume = 1, speed = 1 }: PlayOptions = {}) {
  if (!isOn()) return;
  try {
    const { context, volume: out, sounds } = open();
    out.gain.value = 1;
    let buffer = sounds.get(name);
    if (!buffer) {
      const data = make(context.sampleRate);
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
    // No sound on this device. Everything works without it.
  }
}
