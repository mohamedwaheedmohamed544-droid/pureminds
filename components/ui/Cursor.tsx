"use client";
import { useEffect, useRef } from "react";
import { store } from "@/lib/store";

/** Desktop-only cursor: a dot and an eased ring that reacts to links, project media and magnetic buttons. Off for touch, reduced motion and Essential. */
export default function Cursor({ viewLabel }: { viewLabel: string }) {
  const dot = useRef<HTMLDivElement>(null); const ring = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const fine = matchMedia("(pointer: fine)").matches && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine) return;
    let x = -100, y = -100, rx = -100, ry = -100, raf = 0, mag: HTMLElement | null = null;
    const html = document.documentElement;
    const on = () => html.dataset.intensity !== "essential";
    const move = (e: PointerEvent) => {
      x = e.clientX; y = e.clientY; if (!on()) return;
      const t = e.target as HTMLElement;
      const media = t.closest(".pcard, .gal__item"); const link = t.closest("a, button, [role=button], input, label, select");
      ring.current!.dataset.state = media ? "view" : link ? "link" : "";
      const m = t.closest<HTMLElement>(".btn, .cc__btn, .hotspot");
      if (m !== mag) { if (mag) mag.style.transform = ""; mag = m; }
      if (mag) { const r = mag.getBoundingClientRect(); const dx = (x - (r.left + r.width / 2)) * 0.18, dy = (y - (r.top + r.height / 2)) * 0.28; mag.style.transform = `translate(${dx}px, ${dy}px)`; }
    };
    const tick = () => {
      rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
      if (dot.current && ring.current) { dot.current.style.transform = `translate(${x}px, ${y}px)`; ring.current.style.transform = `translate(${rx}px, ${ry}px)`; html.classList.toggle("has-cursor", on()); }
      raf = requestAnimationFrame(tick);
    };
    const leave = () => { if (mag) mag.style.transform = ""; mag = null; };
    addEventListener("pointermove", move, { passive: true }); document.addEventListener("pointerleave", leave); raf = requestAnimationFrame(tick);
    const un = store.subscribe(() => {});
    return () => { removeEventListener("pointermove", move); document.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf); html.classList.remove("has-cursor"); un(); };
  }, []);
  return (<><div ref={dot} className="cursor-dot" aria-hidden="true" /><div ref={ring} className="cursor-ring" aria-hidden="true"><span>{viewLabel}</span></div></>);
}
