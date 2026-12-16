"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { store, type SceneKey } from "@/lib/store";

gsap.registerPlugin(ScrollTrigger);

/**
 * Motion orchestration — one place for:
 *  - Lenis smooth scrolling (desktop, fine pointer, motion allowed only)
 *  - [data-reveal] scroll reveals (GSAP ScrollTrigger)
 *  - [data-split] line/word headline reveals
 *  - [data-parallax] subtle depth on media
 *  - chapter tracking for the WebGL layer ([data-scene])
 * Everything is disabled under prefers-reduced-motion; content is always visible without JS.
 */
export default function Motion() {
  const pathname = usePathname();
  const first = useRef(true);

  // Smooth scroll (once)
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const coarse = matchMedia("(pointer: coarse)").matches;
    if (reduced || coarse) return;
    const lenis = new Lenis({ lerp: 0.11, wheelMultiplier: 0.95 });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0);
    (window as any).__lenis = lenis;
    return () => { gsap.ticker.remove(tick); lenis.destroy(); delete (window as any).__lenis; };
  }, []);

  // Per-page animations + chapter tracking
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (first.current) { first.current = false; } else {
      // Client-side route change: reset scroll and move focus to the new content (WCAG focus-on-route-change)
      window.scrollTo(0, 0);
      (window as any).__lenis?.scrollTo(0, { immediate: true });
      document.getElementById("main")?.focus({ preventScroll: true });
    }

    const ctx = gsap.context(() => {
      if (!reduced) {
        document.documentElement.classList.add("js-motion");
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
          const d = parseFloat(el.dataset.delay || "0");
          gsap.fromTo(el, { autoAlpha: 0, y: 36 }, { autoAlpha: 1, y: 0, duration: 1.0, delay: d, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-stagger]").forEach((el) => {
          gsap.fromTo(el.children, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.06, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 85%", once: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((el) => {
          const words = el.querySelectorAll<HTMLElement>(".w > span");
          gsap.fromTo(words, { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.045, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 90%", once: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const amt = parseFloat(el.dataset.parallax || "12");
          gsap.fromTo(el, { yPercent: -amt / 2 }, { yPercent: amt / 2, ease: "none", scrollTrigger: { trigger: el.parentElement || el, start: "top bottom", end: "bottom top", scrub: true } });
        });
      }
    });
    requestAnimationFrame(() => ScrollTrigger.refresh());

    // Chapter tracking for the 3D layer
    let raf = 0;
    const measure = () => {
      raf = 0;
      const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
      const mid = innerHeight * 0.5;
      const hits = sections.filter((s) => { const r = s.getBoundingClientRect(); return r.top <= mid && r.bottom > mid; });
      let active = hits[hits.length - 1] || null; // deepest match wins (nested chapters)
      if (!active) { const first = sections[0]; active = first && first.getBoundingClientRect().top > mid ? first : sections[sections.length - 1] || null; }
      if (!active) return store.set({ scene: "ambient", sceneProgress: 0 });
      const r = active.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, (mid - r.top) / Math.max(1, r.height)));
      store.set({ scene: active.dataset.scene as SceneKey, sceneProgress: Math.round(p * 50) / 50 });
      document.documentElement.dataset.scene = active.dataset.scene;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(measure); };
    measure();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => { ctx.revert(); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [pathname]);

  return null;
}
