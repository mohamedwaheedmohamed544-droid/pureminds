"use client";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { store } from "@/lib/store";

const Scene = dynamic(() => import("./Scene"), { ssr: false, loading: () => null });

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

/** Fixed full-viewport WebGL layer behind the page, plus chapter tracking and pointer input. */
export default function UniverseLayer() {
  const [cfg, setCfg] = useState<null | { count: number; reduced: boolean; dpr: [number, number] }>(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const params = new URLSearchParams(location.search);
    if (!hasWebGL() || params.has("nogl")) { setFallback(true); store.set({ webgl: "off" }); document.documentElement.dataset.webgl = "off"; return; }
    const mobile = window.matchMedia("(max-width: 820px), (pointer: coarse)").matches;
    const cores = navigator.hardwareConcurrency || 4;
    const mem = (navigator as any).deviceMemory || 4;
    const low = cores <= 4 || mem <= 2;
    const count = mobile ? (low ? 3500 : 6000) : low ? 7000 : 14000;
    const dpr: [number, number] = mobile ? [1, 1.5] : [1, 1.75];
    // Defer the 3D bundle until the browser is idle so text/LCP render first.
    const start = () => { setCfg({ count, reduced, dpr }); store.set({ webgl: "on" }); document.documentElement.dataset.webgl = "on"; };
    const ric = (window as any).requestIdleCallback as undefined | ((cb: () => void, o?: any) => number);
    let id = 0; let cancelled = false;
    const schedule = () => { if (cancelled) return; id = ric ? ric(start, { timeout: mobile ? 3500 : 1500 }) : window.setTimeout(start, mobile ? 1500 : 400); };
    const delay = window.setTimeout(schedule, mobile ? 1200 : 0); // mobile: let the first paint and hydration finish first
    return () => { cancelled = true; clearTimeout(delay); if (!ric) clearTimeout(id); };
  }, []);

  // Pointer → store (normalised device coords)
  useEffect(() => {
    let raf = 0; let px = 0, py = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      px = (e.clientX / innerWidth) * 2 - 1; py = -((e.clientY / innerHeight) * 2 - 1);
      if (!raf) raf = requestAnimationFrame(() => { raf = 0; store.set({ pointer: { x: px, y: py } }); });
    };
    const onLeave = () => store.set({ pointer: { x: 9, y: 9 } });
    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => { window.removeEventListener("pointermove", onMove); document.removeEventListener("pointerleave", onLeave); };
  }, []);

  return (
    <div className="universe" aria-hidden="true">
      <div className="universe__backdrop" />
      {cfg && !fallback && <div className="universe__canvas"><Scene count={cfg.count} reduced={cfg.reduced} dpr={cfg.dpr} /></div>}
      <div className="universe__vignette" />
    </div>
  );
}
