import { useSyncExternalStore } from "react";

/** Every sound is synthesised, so there is nothing to download or license. */
const key = "ascent.quiet";
let quiet = false;
try {
  quiet = localStorage.getItem(key) === "1";
} catch {
  // Sound stays on for this visit.
}
let audio: AudioContext | null = null;
let engine: { gain: GainNode; tone: BiquadFilterNode } | null = null;
let burning = false;
let distance = 0;
const watchers = new Set<() => void>();

/** Browsers only allow sound after a tap, so call this from one. */
export function unlock() {
  if (quiet || typeof AudioContext === "undefined") return;
  audio ??= new AudioContext();
  if (audio.state !== "running") audio.resume().catch(() => {});
}
function start(context: AudioContext) {
  const buffer = context.createBuffer(
    1,
    context.sampleRate * 2,
    context.sampleRate,
  );
  const data = buffer.getChannelData(0);
  let low = 0;
  for (let i = 0; i < data.length; i++) {
    low = low * 0.97 + (Math.random() * 2 - 1) * 0.12;
    data[i] = low;
  }
  const noise = context.createBufferSource();
  noise.buffer = buffer;
  noise.loop = true;
  const tone = context.createBiquadFilter();
  tone.type = "lowpass";
  const gain = context.createGain();
  gain.gain.value = 0;
  noise.connect(tone).connect(gain).connect(context.destination);
  noise.start();
  return { gain, tone };
}
function settle() {
  if (!audio) return;
  const loud = burning && !quiet;
  if (!engine && !loud) return;
  engine ??= start(audio);
  // Fades and dulls as the rocket climbs away.
  const near = 1 / (1 + distance / 150);
  const now = audio.currentTime;
  engine.gain.gain.setTargetAtTime(loud ? 0.25 + 0.55 * near : 0, now, 0.08);
  engine.tone.frequency.setTargetAtTime(250 + 900 * near, now, 0.2);
}
export function setEngine(on: boolean, height = 0) {
  burning = on;
  distance = height;
  settle();
}
function note(pitch: number, at: number, length: number, level = 0.12) {
  if (!audio || quiet) return;
  const from = audio.currentTime + at;
  const wave = audio.createOscillator();
  const gain = audio.createGain();
  wave.type = "triangle";
  wave.frequency.value = pitch;
  gain.gain.setValueAtTime(0, from);
  gain.gain.linearRampToValueAtTime(level, from + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, from + length);
  wave.connect(gain).connect(audio.destination);
  wave.start(from);
  wave.stop(from + length);
}
function buzz(pattern: number[]) {
  // Safari has no vibration, and Chrome refuses it before the first tap.
  if (!quiet && navigator.userActivation?.hasBeenActive !== false)
    navigator.vibrate?.(pattern);
}
const cues = {
  count: () => note(520, 0, 0.12),
  ignition: () => {
    note(780, 0, 0.35);
    buzz([80, 40, 260]);
  },
  met: () => {
    [523, 659, 784].forEach((p, i) => note(p, i * 0.11, 0.4));
    buzz([40, 60, 40]);
  },
  missed: () => {
    [330, 262].forEach((p, i) => note(p, i * 0.16, 0.4));
    buzz([160]);
  },
};
export const cue = (name: keyof typeof cues) => cues[name]();
export const useQuiet = () =>
  useSyncExternalStore(
    (tell) => {
      watchers.add(tell);
      return () => watchers.delete(tell);
    },
    () => quiet,
  );
export function setQuiet(next: boolean) {
  quiet = next;
  try {
    localStorage.setItem(key, next ? "1" : "0");
  } catch {
    // The choice still applies until the page closes.
  }
  if (next) navigator.vibrate?.(0);
  unlock();
  settle();
  watchers.forEach((tell) => tell());
}
