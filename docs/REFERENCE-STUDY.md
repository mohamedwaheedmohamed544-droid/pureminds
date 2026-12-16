# Reference Study — PureMinds Universe V3

**How to read this:** "Inspected" means a page was fetched during V3 work. The fetch tool returns page **text**, so even inspected sites were not seen running (no WebGL, sound or motion observed). Nothing was copied: no code, assets, layouts or audio were taken from any reference.

| Reference | Inspected? | What was actually learned | Applied in PureMinds V3 as |
|---|---|---|---|
| Lusion (lusion.co) | Yes, page text only | Explicit play/mute control and a visible scroll cue; work presented as cards with tags | Sound is a visible, opt-in control (Header + Control Center, off by default); scroll cue in the hero; project cards carry category · year |
| Immersive Garden: ATEN7 case | Yes, page text only | A single "metamorphic" object that changes form; real-time procedural 3D; sound design described as part of the piece | The Creative Nucleus: one instanced light-blade object that morphs per chapter (lattice → icosahedron → arches → iris → portal → crown), with a matching procedural soundscape per chapter |
| Polyflow (Codrops/agency write-up) | Yes, page text only | Z-axis "corridor" camera; three layers (3D, DOM, motion) agreeing on depth and timing; Three.js + GSAP + Lenis; fewer particles on mobile | Chapter 06 corridor: the camera travels −Z through portal frames, and DOM captions are derived from the same corridor geometry as WebGL. Intensity tiers lower particle and blade counts on mobile |
| Active Theory | **No** | — | — |
| Resn | **No** | — | — |
| Dogstudio | **No** | — | — |
| Locomotive | **No** | Lenis (by the same studio's ecosystem) is used as a library, not as a reference | — |
| Codrops (other articles) | **No** | — | — |
| Moment Factory | **No** | — | — |
| FutureDeluxe | **No** | — | — |
| UNIT9 | **No** | — | — |
| Bruno Simon | **No** | — | — |
| FWA / Awwwards galleries | **No** | — | — |

## Skills used (actually loaded in this work)
| Skill | Loaded | Used for |
|---|---|---|
| modern-web-design | V3 | Micro-interactions (magnetic buttons, cursor states), View Transitions for theme changes, scroll storytelling, reduced-motion rules |
| lightweight-3d-effects | V3 | Native pointer tilt on gallery cards, implemented without Vanilla-Tilt (no extra dependency) |
| web3d-integration-patterns | V1 (guidelines carried into V3) | One persistent canvas, a shared external store for DOM + WebGL + audio, cleanup of GSAP contexts |
| ui-ux-pro-max | V1 (guidelines carried into V3) | Contrast, touch targets, focus states, reduced motion |
| animejs | **Not loaded in V3** | GSAP already covers timelines and staggers; adding Anime.js would duplicate the engine |
| animated-component-libraries | **Not loaded in V3** | Magic UI and React Bits need Tailwind + Motion, which this codebase does not use; components were hand-built instead |
