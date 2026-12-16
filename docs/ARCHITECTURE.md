# Architecture

## Stack (as built)

| Layer | Choice | Version | Why |
| --- | --- | --- | --- |
| Framework | Next.js App Router, React, TypeScript (strict) | 16.5.2 / 19.3 / 5.x | SSG for every page (indexable, fast LCP), route handlers for leads, Vercel-native |
| 3D | three + @react-three/fiber | 0.187.0 / 9.8.2 | One persistent canvas; R3F gives declarative lifecycle + disposal |
| Motion | GSAP + ScrollTrigger, Lenis | 3.15.1 / 1.x | Scroll choreography and smooth scroll; one animation library only |
| Validation | zod | 3.x | Same schema on client and server |
| CMS | Decap CMS (git-based) | 3.8 (CDN, /admin only) | No database, no hosting fee, bilingual JSON, editorial workflow |
| Fonts | Montserrat + Alexandria (variable, OFL), self-hosted | — | Official brand typefaces from the brand guide |

**Deliberately not used:** Drei (nothing needed beyond core R3F), Motion/Framer Motion, anime.js, Lottie, Magic UI/React Bits (the "animated-component-libraries" skill). The brief asks to avoid redundant animation libraries; GSAP covers every animation, and there are no After Effects/Lottie assets from PureMinds. Postprocessing (bloom) was skipped to protect mobile GPU budgets; the glow is done in the particle shader.

## Rendering model

```
<html dir> (app/[locale]/layout.tsx, server)
 ├─ UniverseLayer  (fixed, z-0, client)  ── one <Canvas>, lazy-loaded after idle
 │    └─ Scene: Particles (ShaderMaterial, N = 3.5k–14k by device) + GlobeMarkers + CameraRig + AdaptiveQuality
 ├─ Header / Menu / Consent  (client islands)
 ├─ <main>  page content (server-rendered HTML; client islands only where interactive)
 └─ Motion  (client): Lenis, [data-reveal]/[data-split]/[data-parallax], chapter tracking
```

- **Chapter → formation.** Every section carries `data-scene="hero|events|campaigns|production|ecosystem|inside|globe|people|impact|ambient"`. `Motion` finds the deepest section crossing the viewport midline and writes `{scene, sceneProgress}` to a tiny external store (`lib/store.ts`). The WebGL layer subscribes without React re-renders.
- **Morph.** Each formation is a procedurally generated Float32Array (`components/universe/shapes.ts`). On change, the current interpolated positions are frozen as `aFrom`, the new formation becomes `aTo`, and `uMix` animates 0→1 with a per-particle stagger and in-flight swirl. Colours cross-fade to the chapter palette (brand colours only).
- **Interaction.** Pointer repulsion is computed in clip space in the vertex shader; camera parallax + scroll dolly in `CameraRig`; the globe rotates to a selected location; ecosystem nodes are DOM/SVG over the constellation (accessible).
- **Progressive enhancement.** HTML is complete without JS. No WebGL (or `?nogl`) → gradient backdrop + SVG fallbacks. `prefers-reduced-motion` → no Lenis, no reveals, static formations rendered on demand (`frameloop="demand"`).
- **Adaptive quality.** Device class sets particle count and DPR cap; after 120 frames, if average frame time > 25 ms, DPR drops to 1. The 3D bundle loads after `requestIdleCallback` (later on mobile) so text and LCP come first.
- **Resource management.** One canvas for the whole session (persists across client navigation); geometries/materials disposed on unmount; measured heap stays flat across route changes (see testing report).

## Content model
`content/*.json` uses Decap's `single_file` i18n structure: `{ "ar": {...}, "en": {...} }`. Every record carries a `verification` value (`profile | caption | inferred | conflict | verified`). `lib/content.ts` loads JSON at build time (server-only). Projects are one file each in `content/projects/`. Case-study narrative fields (`challenge`, `objectives`, `approach`, `methodology`, `outcomes`, `video`) are `null` and are **not rendered** until filled — nothing is fabricated. Append `?review` to any URL to see the editorial gaps (hidden from visitors).

## i18n
Routes `/ar/…` and `/en/…` (`generateStaticParams`, `dynamicParams = false`). `<html lang dir>` per locale; logical CSS properties throughout (`margin-inline`, `inset-inline`), mirrored arrows, direction-aware menu motion, `<bdi>` for Latin labels in Arabic. Language switch keeps the current page and stores the preference; `/` redirects using it (server: 307 → `/ar/`; static: script reading `pm-locale`). Canonical + `hreflang` (ar, en, x-default) on every page, sitemap with alternates.

## Lead flow
`BriefBuilder` (4 steps, draft autosave in sessionStorage, inline validation, focus-to-error, live capability recommendations) → `POST /api/leads/` (multipart). Server: zod validation, honeypot, minimum completion time (4 s), per-IP rate limit (5 / 10 min), attachment type/size allow-list (PDF/DOCX/PPTX/images ≤ 10 MB, max 3), deterministic categorisation (primary capability, integrated flag, score, A/B/C tier). Delivery: local JSON in development, or a signed (HMAC-SHA256) webhook to an approved CRM/automation endpoint when enabled. Without a destination the API returns 503 and the form offers the business-development email instead. Attachments' bytes are not persisted until approved storage exists (metadata only). Conversion events go to `window.dataLayer` only after analytics consent.

## Security
Security headers (nosniff, referrer policy, frame options, permissions policy) in `next.config.ts`; no secrets in client code; `.env*` ignored; JSON-LD injected from trusted build-time data only; CMS admin `noindex` and disallowed in robots.

## Skills and tools used in this build
- **web3d-integration-patterns** — layered architecture (fixed WebGL layer + DOM + GSAP), external store to avoid R3F re-renders, cleanup patterns.
- **ui-ux-pro-max** — applied its priority checklist (contrast, focus, touch targets, reduced motion, forms, CLS). Its bundled search script is not installed in this environment, so the design-system generator could not be run.
- **frontend/modern web design guidance** — editorial type scale, purposeful motion.
- **Not applicable / unavailable:** lottie-animations and animejs (redundant with GSAP, no assets), animated-component-libraries (would add generic components and a second animation runtime), website-icons (only two inline SVG glyphs needed), design-system plugin (the official brand guide already defines the system). Reference-site benchmarking by live browsing was not performed in this session (see LIMITATIONS).
