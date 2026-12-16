# Design System

Source of truth: the PureMinds brand guide (`pureminds-logo.pdf`, pp. 2–3) and the Profile 2027. Implemented in `app/globals.css`.

## Colour (official)
| Token | Hex | Role |
| --- | --- | --- |
| `--c-cyan` | #009ADE | Primary interactive accent, primary buttons, focus |
| `--c-navy` | #001C38 | Brand navy; text on cyan buttons (5.46:1) |
| `--c-ink` | #020B16 | Site ground (derived deep tone of navy for cinematic contrast) |
| `--c-white` / `--c-mist` | #FFFFFF / #E4E4E4 | Text, surfaces |
| `--c-grey` / `--c-char` | #C4C4C4 / #333333 | Secondary neutrals |
| `--c-amber` | #F6AA08 | World 01 · Events & Experiences |
| `--c-cyan` | #009ADE | World 02 · Communications & Campaigns |
| `--c-teal` | #1DB5AF | World 03 · Production & Creative / Inside PureMinds |
| `--c-orange` | #F75226 | Impact / closing chapter, project-site markers |

The brief's indicative palette (#00A6CE, #F17B30, #21823B, #F43E3E) differs from the brand guide; the guide was used. **White text on #009ADE is 3.15:1 and fails WCAG AA**, so primary buttons use navy text on cyan.

## Typography
- Latin: **Montserrat** variable (OFL) — display 800, `letter-spacing: -0.045em`, uppercase hero wordmark.
- Arabic: **Alexandria** variable (OFL) — display 700, line-height 1.18 (headings) / 1.85 (body), no tracking.
- Fluid scale: `--t-d1` (hero) clamp(3.4rem, 12.5vw, 13.5rem) → `--t-d2`, `--t-d3`, `--t-xl`, `--t-lg`, body 17px.
- Self-hosted woff2 with unicode-range, locale-specific preload (prevents Arabic layout shift).

## Layout
Max width 1480px, fluid gutters `clamp(20px, 5vw, 72px)`, 12-column project grid, hairline rules (`--line`) instead of cards, square corners, outline numerals for chapters. Breakpoints: 1100px (tablet), 720px (phone).

## Motion language
| Pattern | Use | Spec |
| --- | --- | --- |
| Masked word rise (`data-split`) | Section headlines | 1.1s expo.out, 45ms stagger |
| Reveal (`data-reveal`) | Paragraphs, media | 1.0s expo.out, 36px rise, once |
| Stagger (`data-stagger`) | Lists, stats, grids | 0.9s, 60ms |
| Parallax (`data-parallax`) | Media inside frames | ±5–6% scrub |
| Formation morph | Chapter change in 3D | 2.0s, per-particle stagger + swirl |
| Hero brand reveal | Letters of PUREMINDS | blur → sharp, 55ms stagger, no blocking intro |
All motion is disabled under `prefers-reduced-motion`; hero copy animates by transform only (always visible for LCP).

## 3D formations (one per chapter)
hero: converging vortex + halo ring · events: truss, LED wall, light beams, audience field · campaigns: connected sphere network + orbits · production: lens rings, aperture blades, film strip · ecosystem: core + 6 clusters with links · inside: studio volume 20×15 m at 1:2 with grids and LED wall (**conceptual**) · globe: dotted sphere + verified location markers · people: 275 points of light · impact: horizon burst.

## Components
Header (desktop nav, sound, language, CTA, full-screen menu dialog with focus trap) · Eyebrow · Split headline · PageHero · World row · Project card (hover cross-fade to collage) · Work explorer (category + sector filters with counts) · Ecosystem network (SVG, keyboard arrows) · Globe explorer (accessible list) · Stats · Values · Awards · Brief builder · Contact form · Consent banner · Review panel (`?review`).

## Audio
Generative ambient (four detuned voices + filtered noise), retuned per chapter, filter follows scroll and pointer. Off by default, explicit activation, preference persisted, resumes on next gesture. Independent of any future video audio (each video should carry its own mute control).
