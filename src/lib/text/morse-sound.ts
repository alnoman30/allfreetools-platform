import type { Beep } from "./morse";

/** The beeps as samples, with soft edges so they do not click. */
export function morseSamples(beeps: readonly Beep[], length: number, { dot, pitch }: { /** Milliseconds. */ dot: number; pitch: number }, rate: number) {
  const unit = (dot / 1000) * rate;
  const data = new Float32Array(Math.ceil((length + 2) * unit));
  const edge = Math.min(0.006 * rate, unit / 4);
  for (const beep of beeps) {
    const start = Math.round((beep.at + 0.5) * unit);
    const samples = Math.round(beep.length * unit);
    for (let i = 0; i < samples; i++) data[start + i] = Math.sin((2 * Math.PI * pitch * i) / rate) * 0.45 * Math.min(1, i / edge, (samples - i) / edge);
  }
  return data;
}

/** A WAV file, which every player can open. */
export function toWav(data: Float32Array, rate: number) {
  const view = new DataView(new ArrayBuffer(44 + data.length * 2));
  const write = (at: number, text: string) => Array.from(text, (letter, index) => view.setUint8(at + index, letter.charCodeAt(0)));
  write(0, "RIFF");
  view.setUint32(4, 36 + data.length * 2, true);
  write(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, rate, true);
  view.setUint32(28, rate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  write(36, "data");
  view.setUint32(40, data.length * 2, true);
  data.forEach((value, index) => view.setInt16(44 + index * 2, Math.max(-1, Math.min(1, value)) * 32767, true));
  return new Blob([view], { type: "audio/wav" });
}

/** Plays samples. `onTime` is called with the seconds that have passed, on every frame. */
export function playSamples(make: (rate: number) => Float32Array<ArrayBuffer>, onTime: (seconds: number) => void, onEnd: () => void) {
  const context = new AudioContext();
  const data = make(context.sampleRate);
  const buffer = context.createBuffer(1, data.length, context.sampleRate);
  buffer.copyToChannel(data, 0);
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  let frame = 0;
  let over = false;
  const begin = context.currentTime + 0.05;
  const stop = () => {
    if (over) return;
    over = true;
    cancelAnimationFrame(frame);
    void context.close();
    onEnd();
  };
  const tick = () => {
    const passed = context.currentTime - begin;
    if (passed >= buffer.duration) return stop();
    onTime(passed);
    frame = requestAnimationFrame(tick);
  };
  void context.resume();
  source.start(begin);
  frame = requestAnimationFrame(tick);
  return stop;
}
