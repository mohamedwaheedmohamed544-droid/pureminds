"use client";
import { DEFAULTS, DEFAULT_AUDIO, applyPrefs, loadPrefs, savePrefs, type AudioPrefs, type IntensityPref, type Prefs, type ThemePref } from "./experience";
import { disableAudio, enableAudio, playMotif, uiSound, updateMix } from "./audio";

let prefs: Prefs = DEFAULTS; let ready = false;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());

export const prefsStore = {
  get: () => prefs,
  subscribe(f: () => void) { subs.add(f); return () => { subs.delete(f); }; },
  init() {
    if (ready) return; ready = true;
    prefs = loadPrefs(); applyPrefs(prefs); emit();
    // Follow the OS while "system" is selected; never override an explicit choice
    matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => { if (prefs.theme === "system") applyPrefs(prefs, { animate: true }); });
    // Sound never auto-starts: a stored "on" waits for the visitor's next gesture (browser autoplay rules)
    if (prefs.audio.enabled) {
      const go = () => { enableAudio(prefs.audio); off(); };
      const off = () => { removeEventListener("pointerdown", go); removeEventListener("keydown", go); };
      addEventListener("pointerdown", go, { once: true }); addEventListener("keydown", go, { once: true });
    }
  },
  setTheme(theme: ThemePref, origin?: { x: number; y: number }) { prefs = { ...prefs, theme }; savePrefs(prefs); applyPrefs(prefs, { animate: true, origin }); uiSound("shimmer", origin?.x); emit(); },
  setIntensity(intensity: IntensityPref) { prefs = { ...prefs, intensity }; savePrefs(prefs); applyPrefs(prefs); emit(); },
  async setSound(on: boolean, motif = false) {
    prefs = { ...prefs, audio: { ...prefs.audio, enabled: on } }; savePrefs(prefs); emit();
    if (on) await enableAudio(prefs.audio, { motif }); else disableAudio();
  },
  setMix(patch: Partial<AudioPrefs>) { prefs = { ...prefs, audio: { ...prefs.audio, ...patch } }; savePrefs(prefs); updateMix(prefs.audio); emit(); },
  resetAudio() { const enabled = prefs.audio.enabled; prefs = { ...prefs, audio: { ...DEFAULT_AUDIO, enabled } }; savePrefs(prefs); updateMix(prefs.audio); emit(); },
  resetAll() { prefs = { ...DEFAULTS, audio: { ...DEFAULT_AUDIO } }; savePrefs(prefs); disableAudio(); applyPrefs(prefs, { animate: true }); try { sessionStorage.removeItem("pm-intro"); } catch {} emit(); },
  motif: playMotif,
};
