"use client";
import { useEffect, useRef, useSyncExternalStore } from "react";
import { store } from "@/lib/store";
import { uiSound } from "@/lib/audio";

export type Chapter = { id: string; n: string; label: string; scene: string; scenes?: string[] };

/** Chapter progress + direct navigation for the homepage journey (keyboard accessible, no scroll hijack). */
export default function ChapterRail({ chapters, label }: { chapters: Chapter[]; label: string }) {
  const scene = useSyncExternalStore(store.subscribe, () => store.get().scene, () => "hero");
  // Progress is painted straight to the bar (no React render per scroll frame)
  const bar = useRef<HTMLSpanElement>(null);
  useEffect(() => store.subscribe(() => { if (bar.current) bar.current.style.transform = `scaleY(${Math.max(0.08, store.get().sceneProgress)})`; }), []);
  const idx = Math.max(0, chapters.findIndex((c) => c.scene === scene || !!c.scenes?.includes(scene)));
  const go = (id: string, e: React.MouseEvent) => {
    e.preventDefault(); uiSound("tick", e.clientX);
    const el = document.getElementById(id); if (!el) return;
    const lenis = (window as any).__lenis; lenis ? lenis.scrollTo(el, { duration: 1.6 }) : el.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    history.replaceState(null, "", `#${id}`); el.focus({ preventScroll: true });
  };
  return (
    <nav className="rail" aria-label={label}>
      <ol>
        {chapters.map((c, i) => (
          <li key={c.id} className={i === idx ? "is-active" : i < idx ? "is-past" : ""}>
            <a href={`#${c.id}`} onClick={(e) => go(c.id, e)} aria-current={i === idx ? "step" : undefined}>
              <span className="rail__n num">{c.n}</span><span className="rail__label">{c.label}</span>
              {i === idx && <span ref={bar} className="rail__bar" style={{ transform: "scaleY(0.08)" }} aria-hidden="true" />}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
