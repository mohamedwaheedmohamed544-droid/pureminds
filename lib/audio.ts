"use client";
// Generative ambient soundscape (Web Audio API). Fully synthesised in the browser: no audio files, no licensing.
// Off by default; only starts after an explicit user gesture. Chapter changes retune the drone.
import { store, type SceneKey } from "./store";

const CHORDS: Record<SceneKey, number[]> = {
  hero: [55, 82.41, 110, 164.81], events: [49, 73.42, 98, 146.83], campaigns: [58.27, 87.31, 116.54, 174.61],
  production: [41.2, 61.74, 82.41, 123.47], ecosystem: [55, 82.41, 123.47, 164.81], inside: [46.25, 69.3, 92.5, 138.59],
  globe: [55, 73.42, 110, 146.83], people: [61.74, 92.5, 123.47, 185], impact: [65.41, 98, 130.81, 196], ambient: [55, 82.41, 110, 164.81],
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let filter: BiquadFilterNode | null = null;
let oscs: OscillatorNode[] = [];
let unsub: (() => void) | null = null;
let lastScene: SceneKey | null = null;
const KEY = "pm-sound";

function build() {
  ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0;
  filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = 700; filter.Q.value = 0.7;
  const comp = ctx.createDynamicsCompressor();
  filter.connect(master); master.connect(comp); comp.connect(ctx.destination);
  // detuned saw/sine voices
  oscs = CHORDS.hero.map((f, i) => {
    const o = ctx!.createOscillator(); o.type = i % 2 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = (i - 1.5) * 4;
    const g = ctx!.createGain(); g.gain.value = 0.16 / (i + 1);
    const lfo = ctx!.createOscillator(); lfo.frequency.value = 0.05 + i * 0.03; const lg = ctx!.createGain(); lg.gain.value = 0.05 / (i + 1);
    lfo.connect(lg); lg.connect(g.gain); lfo.start();
    o.connect(g); g.connect(filter!); o.start(); return o;
  });
  // airy noise bed
  const len = ctx.sampleRate * 2; const buf = ctx.createBuffer(1, len, ctx.sampleRate); const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * 0.5;
  const n = ctx.createBufferSource(); n.buffer = buf; n.loop = true; const nf = ctx.createBiquadFilter(); nf.type = "bandpass"; nf.frequency.value = 1800; nf.Q.value = 0.6;
  const ng = ctx.createGain(); ng.gain.value = 0.015; n.connect(nf); nf.connect(ng); ng.connect(master); n.start();
}

function retune() {
  if (!ctx || !filter) return;
  const s = store.get();
  if (s.scene !== lastScene) {
    lastScene = s.scene;
    const t = ctx.currentTime;
    CHORDS[s.scene].forEach((f, i) => oscs[i]?.frequency.setTargetAtTime(f, t, 1.2));
  }
  filter.frequency.setTargetAtTime(500 + s.sceneProgress * 900 + (s.pointer.x < 2 ? (s.pointer.y + 1) * 200 : 0), ctx.currentTime, 0.4);
}

export async function setSound(on: boolean) {
  try { localStorage.setItem(KEY, on ? "on" : "off"); } catch {}
  store.set({ sound: on });
  if (on) {
    if (!ctx) build();
    await ctx!.resume();
    master!.gain.setTargetAtTime(0.5, ctx!.currentTime, 0.8);
    unsub ??= store.subscribe(retune);
    retune();
  } else if (ctx && master) {
    master.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    setTimeout(() => { if (!store.get().sound) ctx?.suspend(); }, 900);
  }
}

/** The stored preference. Browsers require a gesture before audio can start, so a stored "on" waits for the next interaction. */
export function soundPreference(): boolean {
  try { return localStorage.getItem(KEY) === "on"; } catch { return false; }
}
