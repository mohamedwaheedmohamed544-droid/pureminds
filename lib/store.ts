"use client";
// Tiny external store shared by the DOM layer and the WebGL layer (no React re-renders in the render loop).
export type SceneKey = "hero" | "events" | "campaigns" | "production" | "ecosystem" | "inside" | "globe" | "people" | "impact" | "ambient";

type State = {
  scene: SceneKey;
  sceneProgress: number; // 0..1 progress through the active section
  pointer: { x: number; y: number }; // -1..1
  globeTarget: { lat: number; lng: number } | null;
  focusNode: number; // ecosystem node highlight, -1 none
  sound: boolean;
  webgl: "unknown" | "on" | "off";
};

const state: State = { scene: "hero", sceneProgress: 0, pointer: { x: 0, y: 0 }, globeTarget: null, focusNode: -1, sound: false, webgl: "unknown" };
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
  subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; },
};
