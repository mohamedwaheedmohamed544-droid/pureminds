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
      const main = document.getElementById("main");
      main?.focus({ preventScroll: true });
      if (!reduced && main) { main.classList.remove("pt-enter"); void main.offsetWidth; main.classList.add("pt-enter"); }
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
        // Concept → reality: media is revealed by scroll (clip) while its blueprint grid fades out
        // World 01: the hall is drawn as a line plan, then the real pavilion fills it in
        gsap.utils.toArray<HTMLElement>("[data-concept]").forEach((fig) => {
          const paths = fig.querySelectorAll<SVGPathElement>("[data-draw]");
          paths.forEach((p) => { const L = p.getTotalLength(); p.style.strokeDasharray = `${L}`; p.style.strokeDashoffset = `${L}`; });
          const tl = gsap.timeline({ scrollTrigger: { trigger: fig, start: "top 85%", end: "bottom 35%", scrub: 0.6 } });
          tl.to(paths, { strokeDashoffset: 0, stagger: 0.05, ease: "none", duration: 0.5 }, 0)
            .fromTo(fig.querySelector(".w4e__photo"), { clipPath: "inset(0 0 100% 0)", scale: 1.08 }, { clipPath: "inset(0 0 0% 0)", scale: 1, ease: "none", duration: 0.45 }, 0.45)
            .to(fig.querySelector(".w4e__plan"), { opacity: 0.18, ease: "none", duration: 0.3 }, 0.6)
            .fromTo(fig.querySelector(".w4e__c2"), { opacity: 0 }, { opacity: 1, duration: 0.15 }, 0.8)
            .to(fig.querySelector(".w4e__c1"), { opacity: 0.35, duration: 0.15 }, 0.8);
        });
        // World 02: one message unfolds into the formats it lives in
        gsap.utils.toArray<HTMLElement>("[data-fan]").forEach((box) => {
          const fmts = box.querySelectorAll<HTMLElement>(".w4c__fmt");
          gsap.timeline({ scrollTrigger: { trigger: box, start: "top 80%", end: "center 40%", scrub: 0.6 } })
            .fromTo(fmts, { x: 0, y: 0, rotate: 0, scale: 0.4, opacity: 0 }, { x: (i) => ["-62%", "58%", "-48%", "52%"][i % 4], y: (i) => ["-58%", "-46%", "52%", "60%"][i % 4], rotate: (i) => [-6, 5, 4, -5][i % 4], scale: 1, opacity: 1, stagger: 0.08, ease: "none" }, 0)
            .fromTo(box.querySelector(".w4c__word"), { letterSpacing: "0.2em" }, { letterSpacing: "0em", ease: "none" }, 0);
        });
        // World 03: the lens iris opens onto the studio
        gsap.utils.toArray<HTMLElement>("[data-iris]").forEach((lens) => {
          const blades = lens.querySelectorAll<SVGPathElement>(".w4p__blade");
          gsap.timeline({ scrollTrigger: { trigger: lens, start: "top 85%", end: "center 45%", scrub: 0.6 } })
            .fromTo(blades, { attr: { d: "M0 0 L120 -30 L120 120 L-20 120 Z" } }, { attr: { d: "M70 -30 L120 -30 L120 120 L95 120 Z" }, ease: "none" }, 0)
            .fromTo(lens.querySelector(".w4p__iris"), { rotate: 0 }, { rotate: 60, ease: "none" }, 0)
            .fromTo(lens.querySelector("img"), { scale: 1.25 }, { scale: 1, ease: "none" }, 0);
        });
        // Proof of Impact: slow push-in on each full-bleed project as it passes
        gsap.utils.toArray<HTMLElement>(".proof__panel").forEach((panel) => {
          const img = panel.querySelector(".cmedia__img");
          if (img) gsap.fromTo(img, { scale: 1.14, yPercent: -4 }, { scale: 1, yPercent: 4, ease: "none", scrollTrigger: { trigger: panel, start: "top bottom", end: "bottom top", scrub: true } });
        });
        gsap.utils.toArray<HTMLElement>("[data-clip]").forEach((el) => {
          const bp = el.querySelector(".blueprint");
          const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: "top 92%", end: "top 38%", scrub: 0.6 } });
          tl.fromTo(el, { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none" }, 0);
          if (bp) tl.fromTo(bp, { opacity: 0.9 }, { opacity: 0, ease: "none" }, 0.15);
          const img = el.querySelector("img"); if (img) tl.fromTo(img, { scale: 1.25 }, { scale: 1, ease: "none" }, 0);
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
      if (store.get().introActive) return;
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
    let wasIntro = store.get().introActive;
    const unIntro = store.subscribe(() => { const i = store.get().introActive; if (wasIntro && !i) onScroll(); wasIntro = i; });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    // Hash deep-links (#chapter) land correctly even with smooth scrolling
    if (location.hash) { const el = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (el) requestAnimationFrame(() => el.scrollIntoView()); }
    return () => { ctx.revert(); unIntro(); removeEventListener("scroll", onScroll); removeEventListener("resize", onScroll); cancelAnimationFrame(raf); };
  }, [pathname]);

  return null;
}
