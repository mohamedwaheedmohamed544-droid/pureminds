"use client";
import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore } from "react";
import { store } from "@/lib/store";
import type { Quality } from "./Scene";

const Scene = dynamic(() => import("./Scene"), { ssr: false, loading: () => null });

function hasWebGL() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } }

function quality(intensity: "full" | "balanced"): Quality {
  const mobile = matchMedia("(max-width: 820px), (pointer: coarse)").matches;
  if (intensity === "full") return mobile ? { particles: 4200, blades: 420, dpr: [1, 1.25], rich: true } : { particles: 14000, blades: 1400, dpr: [1, 1.75], rich: true };
  return mobile ? { particles: 2400, blades: 240, dpr: [1, 1], rich: false } : { particles: 6000, blades: 600, dpr: [1, 1.25], rich: false };
}

/** Fixed full-viewport layer behind the page: WebGL universe (Full/Balanced) or a static art-directed backdrop (Essential / no WebGL). */
export default function UniverseLayer() {
  const intensity = useSyncExternalStore(store.subscribe, () => store.get().intensity, () => "full" as const);
  const [ok, setOk] = useState<null | boolean>(null);
  const [armed, setArmed] = useState(false);
  const reduced = typeof window !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const gl = hasWebGL() && !new URLSearchParams(location.search).has("nogl");
    setOk(gl); store.set({ webgl: gl ? "on" : "off" }); document.documentElement.dataset.webgl = gl ? "on" : "off";
    // During the Genesis intro the scene is needed immediately; otherwise defer to idle so text paints first.
    const intro = document.documentElement.classList.contains("intro");
    // On touch devices even the intro waits a beat, so hydration and first paint finish first (Genesis waits for the scene, max 7 s).
    if (intro && !matchMedia("(pointer: coarse)").matches) { setArmed(true); return; }
    const mobile = matchMedia("(pointer: coarse)").matches; const ric = (window as any).requestIdleCallback;
    // Phones without the intro: the page is readable and tappable first; the scene starts on the first touch or scroll,
    // or after a long idle, so its shader and geometry setup never block the first interaction.
    if (mobile && !intro) {
      let done = false;
      const arm = () => { if (done) return; done = true; cleanup(); ric ? ric(() => setArmed(true), { timeout: 800 }) : setArmed(true); };
      const evs = ["pointerdown", "touchstart", "scroll", "keydown"] as const;
      evs.forEach((e) => addEventListener(e, arm, { passive: true, once: true }));
      const idle = window.setTimeout(arm, 6000);
      const cleanup = () => { clearTimeout(idle); evs.forEach((e) => removeEventListener(e, arm)); };
      return cleanup;
    }
    const t = window.setTimeout(() => { ric ? ric(() => setArmed(true), { timeout: intro ? 1200 : 1200 }) : setArmed(true); }, intro ? 300 : 0);
    return () => clearTimeout(t);
  }, []);

  // Pointer (mouse) and touch-drag → store, in normalised device coordinates
  useEffect(() => {
    let raf = 0, px = 9, py = 9;
    const flush = () => { raf = 0; store.quiet({ pointer: { x: px, y: py } }); };
    const onMove = (e: PointerEvent) => { if (e.pointerType === "touch" && e.buttons === 0) return; px = (e.clientX / innerWidth) * 2 - 1; py = -((e.clientY / innerHeight) * 2 - 1); if (!raf) raf = requestAnimationFrame(flush); };
    const onEnd = (e: PointerEvent) => { if (e.pointerType === "touch") { px = py = 9; if (!raf) raf = requestAnimationFrame(flush); } };
    const onLeave = () => { px = py = 9; flush(); };
    addEventListener("pointermove", onMove, { passive: true }); addEventListener("pointerup", onEnd); document.addEventListener("pointerleave", onLeave);
    return () => { removeEventListener("pointermove", onMove); removeEventListener("pointerup", onEnd); document.removeEventListener("pointerleave", onLeave); };
  }, []);

  const live = ok && armed && intensity !== "essential";
  return (
    <div className="universe" aria-hidden="true">
      <div className="universe__backdrop" />
      <div className="universe__art" />
      {live && <div className="universe__canvas"><Scene key={intensity} q={quality(intensity as "full" | "balanced")} reduced={reduced} /></div>}
      <div className="universe__vignette" />
      <div className="universe__grain" />
    </div>
  );
}
