"use client";
// Visitor preferences: appearance, experience intensity, audio mix. Persisted locally (no account needed).
import { store } from "./store";

export type ThemePref = "signature" | "editorial" | "system";
export type ThemeResolved = "signature" | "editorial";
export type IntensityPref = "auto" | "full" | "balanced" | "essential";
export type Intensity = "full" | "balanced" | "essential";
export type AudioPrefs = { enabled: boolean; master: number; music: number; ambient: number; fx: number; video: number };
export type Prefs = { theme: ThemePref; intensity: IntensityPref; audio: AudioPrefs };

import { KEY, LEGACY_KEY } from "./prepaint";
export { KEY };
export const DEFAULT_AUDIO: AudioPrefs = { enabled: false, master: 0.8, music: 0.7, ambient: 0.6, fx: 0.5, video: 1 };
export const DEFAULTS: Prefs = { theme: "signature", intensity: "auto", audio: DEFAULT_AUDIO };

export function loadPrefs(): Prefs {
  try {
    const raw = localStorage.getItem(KEY); let p = JSON.parse(raw || "{}");
    if (!raw) { p = JSON.parse(localStorage.getItem(LEGACY_KEY) || "{}"); if (p.theme) p.theme = p.theme === "light" ? "editorial" : p.theme === "editorial" ? "signature" : p.theme; }
    const theme: ThemePref = ["signature", "editorial", "system"].includes(p.theme) ? p.theme : DEFAULTS.theme;
    return { theme, intensity: p.intensity || DEFAULTS.intensity, audio: { ...DEFAULT_AUDIO, ...(p.audio || {}) } };
  } catch { return { ...DEFAULTS, audio: { ...DEFAULT_AUDIO } }; }
}
export function savePrefs(p: Prefs) { try { localStorage.setItem(KEY, JSON.stringify(p)); } catch {} }

export function resolveTheme(t: ThemePref): ThemeResolved {
  if (t !== "system") return t;
  return matchMedia("(prefers-color-scheme: light)").matches ? "editorial" : "signature";
}

/** Capability-based recommendation for "auto". */
export function recommendIntensity(): Intensity {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return "essential";
  let gl = false;
  try { const c = document.createElement("canvas"); gl = !!(c.getContext("webgl2") || c.getContext("webgl")); } catch {}
  if (!gl) return "essential";
  const cores = navigator.hardwareConcurrency || 4; const mem = (navigator as any).deviceMemory || 4;
  const coarse = matchMedia("(pointer: coarse)").matches;
  if (cores <= 2 && mem <= 2) return "essential";
  if (cores <= 2 || mem <= 2) return "balanced";
  if (coarse || cores <= 4 || mem <= 4) return "balanced";
  return "full";
}
export const resolveIntensity = (i: IntensityPref): Intensity => (i === "auto" ? recommendIntensity() : i);

/** Apply preferences to the document and the shared store. Theme changes use a View Transition when available. */
export function applyPrefs(p: Prefs, opts: { animate?: boolean; origin?: { x: number; y: number } } = {}) {
  const d = document.documentElement;
  const theme = resolveTheme(p.theme);
  const intensity = resolveIntensity(p.intensity);
  const commit = () => {
    d.dataset.theme = theme; d.dataset.themePref = p.theme; d.dataset.intensity = intensity;
    const meta = document.querySelector('meta[name="theme-color"]');
    meta?.setAttribute("content", theme === "editorial" ? "#f3f4f1" : "#020b16");
    store.set({ theme, intensity });
  };
  const changingTheme = d.dataset.theme !== theme;
  const vt = (document as any).startViewTransition;
  if (opts.animate && changingTheme && vt && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
    const { x, y } = opts.origin || { x: innerWidth / 2, y: innerHeight / 2 };
    d.style.setProperty("--vt-x", `${x}px`); d.style.setProperty("--vt-y", `${y}px`);
    vt.call(document, commit);
  } else commit();
}
