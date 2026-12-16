# Experience System — PureMinds Universe V3

## Genesis (chapter 00) — `components/universe/Genesis.tsx`
- **When it shows:** on the first visit in a session. The pre-paint script adds `html.intro` only if there is no `sessionStorage['pm-intro']`, intensity is not Essential, there is no reduced motion and the URL has no `?nointro` or `?nogl`.
- **Real progress:** three tasks, each marked done only when it actually completes — typefaces (`document.fonts.ready`), 3D scene (first rendered frame; or WebGL off; or Essential) and content (`window.load`).
- **Controls:** "Skip intro", "Enter with sound", and a 7 s recovery timeout.
- **Exit:** a portal expansion, after which the nucleus unfolds from the genesis point into the hero. Replay is available from the Control Center.

## Creative Nucleus and scene — `components/universe/*`
One persistent canvas sits behind the content.
- **Particles:** a field that morphs between per-chapter targets.
- **Nucleus:** instanced *light blades* that morph per chapter (mind lattice, icosahedron with spokes, arches, tile wall, iris, portal frames, rings, rig, globe, 275 people columns, crown).
- **Core:** a fresnel core.
- **Corridor:** media planes with a noise dissolve reveal.
- **Camera:** a damped rig with keyframes per chapter. Chapter 06 travels along Z through the corridor.

The hero hotspot pulses the nucleus.

## Themes — `lib/prepaint.ts`, `lib/experience.ts`, `app/globals.css`
| Theme | Character | Scene rendering |
|---|---|---|
| Signature Immersive (default) | Deep navy, cyan light, grain | Additive "glow" blending |
| Light Studio | Off-white studio, navy ink, official navy logo | Normal blending, "ink" mode |
| Dark Editorial | Near-black, warm paper text, desaturated media | "metal" mode |
| System | Follows the OS (light → Light Studio, dark → Dark Editorial) | — |

- **No flash:** the theme is set by an inline script before first paint.
- **No reload:** switching uses `document.startViewTransition` with a circular reveal from the control that was clicked.
- Choices persist in `localStorage['pm-exp-v3']`.

## Intensity (independent of theme)
| Level | WebGL | Particles / blades (desktop · mobile) | Other |
|---|---|---|---|
| Full | yes | 14 000 / 1 400 · 6 500 / 700, DPR ≤ 1.75 | Cursor, grain, intro |
| Balanced | yes | 6 000 / 600 · 3 200 / 360, DPR 1.25 | — |
| Essential | **no** | static art-directed composition | Corridor becomes a horizontal gallery; no intro, no custom cursor |

**Auto** picks a level from device signals:
- reduced motion or no WebGL → Essential
- ≤ 2 cores **and** ≤ 2 GB → Essential
- ≤ 2 cores **or** ≤ 2 GB, a coarse pointer, or ≤ 4 cores/GB → Balanced
- otherwise → Full

Adaptive DPR lowers resolution when frame time rises. Rendering stops when the tab is hidden.

## Control Center — `components/ui/ControlCenter.tsx`
A floating button opens a panel with:
- Appearance (4 options)
- Intensity (Auto / Full / Balanced / Essential)
- Sound (on/off + 5 levels + reset)
- Language
- Replay intro
- Fullscreen
- Reset all

It is keyboard-operable: Escape closes and focus returns to the button.

## Navigation
- **Chapter rail** (desktop ≥ 1100 px): 12 chapters with live progress. Links are deep (`#chapter-08`) and work on load.
- **Custom cursor**: fine pointers only.
- **Magnetic buttons** and **client page transitions**.
- **Lenis** smooth scroll on fine pointers only. There is no scroll hijacking: native scroll, keyboard and assistive technology keep working.

## Arabic
- `dir="rtl"`; the rail, labels and progress bars mirror.
- Arabic text animates per **word**, never per letter.
- Alexandria is self-hosted and preloaded for `/ar/`.
