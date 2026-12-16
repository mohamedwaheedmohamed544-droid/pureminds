"use client";
// Tiny external store shared by the DOM layer, the WebGL layer and the audio engine (no React re-renders in render loops).
export type SceneKey =
  | "genesis" | "hero" | "connection" | "events" | "campaigns" | "production" | "reality" | "gallery"
  | "ecosystem" | "inside" | "globe" | "people" | "impact" | "ambient";

export type State = {
  scene: SceneKey;
  sceneProgress: number;      // 0..1 progress through the active chapter
  pointer: { x: number; y: number }; // NDC -1..1 (9,9 = none)
  globeTarget: { lat: number; lng: number } | null;
  focusNode: number;
  sound: boolean;
  webgl: "unknown" | "on" | "off";
  theme: "signature" | "light" | "editorial";
  intensity: "full" | "balanced" | "essential";
  introActive: boolean;       // Genesis overlay visible
  sceneReady: boolean;        // first WebGL frame rendered
  pulse: number;              // increments on meaningful interactions (nucleus reacts)
  audioLevel: number;         // 0..1 smoothed audio energy (visual sync)
  corridor: { src: string; title: string }[]; // media for the Imagination → Reality corridor
};

const state: State = {
  scene: "hero", sceneProgress: 0, pointer: { x: 9, y: 9 }, globeTarget: null, focusNode: -1, sound: false, webgl: "unknown",
  theme: "signature", intensity: "full", introActive: false, sceneReady: false, pulse: 0, audioLevel: 0, corridor: [],
};
const subs = new Set<() => void>();

export const store = {
  get: () => state,
  set(patch: Partial<State>) {
    let changed = false;
    for (const k in patch) {
      const key = k as keyof State;
      if (state[key] !== patch[key]) { (state as any)[key] = patch[key]; changed = true; }
    }
    if (changed) subs.forEach((f) => f());
  },
  /** Silent write for high-frequency values read inside render loops (no subscriber fan-out). */
  quiet(patch: Partial<State>) { Object.assign(state, patch); },
  subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; },
};
