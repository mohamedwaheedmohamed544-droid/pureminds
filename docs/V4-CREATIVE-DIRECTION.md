# PureMinds Universe V4 — Creative Direction

**Concept:** *PUREMINDS — The Art of Creating Impact.* Supporting narrative: *From Imagination to Impact* (a website narrative, not a replacement for the approved statement **PURE-MINDS WITH AUTHENTIC IMPACT.**).

Branch: `v4-cinematic-experience` (created from `v3-universe` @ `ba4ac53`, which was verified as the latest commit before work began). `main` and production are untouched.

---

## 1. Phase 0 — V3 audit (validated against the code and the V3 recordings)

| Review point | Validated? | Evidence in V3 | V4 response |
|---|---|---|---|
| 5.1 Technology-led | **Yes** | `components/universe/shapes.ts`: 14 000 particles + 1 400 instanced "light blades" with additive glow on every chapter; Genesis drew a node web | Particles, blades, fresnel core and node web removed. A physical sculpture lit like an installation replaces them |
| 5.2 Repetitive visual language | **Yes** | One particle system morphing to 13 shapes; chapters differed mainly by colour | Each world now has its own medium: architectural line plan, editorial typography, cinema lens |
| 5.3 Projects too small | **Yes** | The corridor showed photos as small planes inside WebGL, with DOM captions | Proof of Impact: 8 full-viewport project panels; the 3D layer switches off there |
| 5.4 Mobile was a scaled desktop | **Partly** | V3 had a Balanced tier and dimming, but the same compositions | Phone-specific compositions: sculpture framed in the upper half, shorter copy, media first, conversion bar (§9) |
| 5.5 Content density | **Yes** | Chapter 02 had the full p. 4 paragraph plus an approach paragraph | Homepage copy is short; long text stays on service pages |
| 5.6 Communications showed events | **Yes** | V3 put Kotler Awards / Digital Government launches / NCC (all *conferences-events* in the data) under Communications | No project cards in Communications. All 32 projects are *conferences-events* or *exhibitions-booths*, so the world is typographic with an honest "case studies being prepared" note |
| 5.7 Homepage too long | **Yes** | 12 chapters, a 720 vh corridor | 8 chapters; no long sticky sections |

## 2. Reference observations (see `REFERENCE-STUDY.md` for the inspection log)
What carried into V4:
- **Moment Factory:** imagery dominates and text is minimal (name, category, venue).
  → Proof of Impact uses full-bleed photography with a title, a category and a single action.
- **UNIT9:** work organised by pillar.
  → Three worlds, each linking to its capability page.
- **Lusion and Dogstudio:** explicit, user-controlled sound.
  → Sound stays opt-in and visible.
- **FutureDeluxe:** a reduce-motion option offered in the interface.
  → The Intensity control (Essential = no WebGL).
- **Instrument:** a clear "Start a Project" CTA, repeated.
  → Header CTA, hero CTA, closing CTA and a phone conversion bar.
- **Locomotive:** a language switch in the header, with canonical language URLs (already in place).

## 3. Art direction plan (and its review against the brief)
**Palette (official brand colours used selectively):**
- Stage `#020E1C`: a deeper value of brand navy, used as the night-stage base.
- Brand navy `#001C38`.
- White `#FFFFFF` and grey `#C4C4C4` for text.
- Cyan `#009ADE`: accent only (CTAs, one inlay on the sculpture).
- Warm stage light `#F6AA08`: light and markers, never a UI fill.
- Editorial paper `#F3F4F1` with navy ink.

**Type:** Montserrat (Latin) and Alexandria (Arabic), both from the brand guide, self-hosted.
- Display: 800 weight with tight tracking. The hero word is a block of type the sculpture stands beside.
- Arabic headlines: tracking 0 and line-height 1.2–1.35.

**Layout:** start-aligned editorial composition (mirrored for RTL). One memorable element per view: the sculpture in 01/08, the work in 04.

**Review against the brief → changes made before building:**
- *First idea:* keep a glowing core inside the sculpture. → **Rejected**: it repeats the V3 "AI orb" read the review criticised. The centre became a **screen playing real project photographs**, so the work sits at the heart of the sculpture.
- *First idea:* blue rim light dominant. → **Changed** to a warm key light from top-left with a cool fill. Lit like a stage, not a hologram.
- *First idea:* reuse the V3 dark "Editorial" theme. → **Changed**: the brief asks for an Editorial *experience* that is clean and content-led, so the light theme became Editorial and the dark editorial theme was retired (preferences migrate).
- *Avoided:* tracked all-caps labels above every heading, identical rounded cards, gradient washes. Numbering is used only where content is a sequence (chapters, the six-step chain, project index).

## 4. Storytelling architecture (homepage)
| # | Chapter | Purpose | Medium | Scene (sound) |
|---|---|---|---|---|
| 01 | The Creative Nucleus | First impression; say what PureMinds does | The sculpture + hero copy + 3 world hotspots | hero |
| 02 | The Power of One | Integrated model | Kinetic headline, the p. 4 six-step chain, team photograph, 4 profile figures | connection |
| 03 | Three Worlds, One Vision | Business pillars | Events: line plan → real COP29 pavilion. Communications: one message → four formats (service names). Production: lens iris → PureMinds Studio, frame strip, waveform | events / campaigns / production |
| 04 | Proof of Impact | Work as evidence | 8 full-viewport project panels + index + link to all work | gallery |
| 05 | One Connected Ecosystem | Group structure | Architectural colonnade of 6 company modules | ecosystem |
| 06 | Inside PureMinds | Operational capability | Full-width studio photograph + unit index | inside |
| 07 | Beyond Borders | Scale and credibility | Editorial world map (Natural Earth) + location list, people, values, awards | globe |
| 08 | Create What's Next | Conversion | The sculpture returns beside the invitation and five actions | impact |

**Sitemap:** unchanged (all V1–V3 routes kept, both languages). The Ecosystem page now uses the colonnade instead of the network diagram. The sculpture appears only on the homepage, so internal pages are content-led with no canvas.

## 5. The signature sculpture — "The Stage" (`components/universe/Scene.tsx`)
- **Form:** three interlocking portal frames, one per business world, rotated 0° / 60° / 120° around a shared axis on a stone plinth. At the centre is a 16:9 screen that crossfades between six real project photographs (Expo 2025 Osaka, GOSH7, COP29, WDS 2024, LEAP 2024, KAQA).
- **Materials:**
  - Brushed aluminium (events)
  - Smoked glass with real transmission on desktop Full (communications)
  - Anodised navy with a thin cyan inlay (production)
  - Matte stone plinth
  - Image-based reflections from a generated room environment, a warm key light, a cool rim light and a soft contact shadow
  - No bloom, no particles
- **Behaviour:**
  - Brand reveal: the portals rise from the plinth after the intro, timed on the clock so it finishes on time at any frame rate.
  - The sculpture follows the cursor slightly and has a slow idle drift.
  - Scrolling the hero opens the portals like an aperture as the camera dollies in.
  - In chapter 02 it moves aside (mirrored in RTL).
  - In chapter 08 it returns beside the closing invitation.
  - Hotspots on each portal are real links to the three worlds, positioned by projecting 3D points to the screen. They are hidden without WebGL.
- **Efficiency:**
  - The canvas renders only in chapters 01, 02 and 08 and stops entirely elsewhere (tested).
  - Adaptive pixel ratio.
  - A frame-budget guard switches slow devices to low-power mode (redraws on scroll only, ≤ 8 per second).
  - Phones use standard (not physical) materials, no transmission, no beam and no MSAA.
  - Essential intensity or no WebGL shows the static backdrop and all content.

## 6. Motion system
| Element | Behaviour | Timing |
|---|---|---|
| Hero word | Letters rise from blur, once, after the intro (Latin word only) | 1.2 s, 45 ms stagger, `cubic-bezier(.16,1,.3,1)` |
| Headlines | Word-level rise (never letter-level; Arabic letterforms always connect) | 1.1 s, 45 ms stagger, expo-out, on entry |
| World 01 | Line plan draws, then the photo wipes in and the plan fades to 18% | scroll-scrubbed (0.6) |
| World 02 | Four format panels fan out from the word | scroll-scrubbed |
| World 03 | Six iris blades retract; the studio image settles from 1.25 → 1 | scroll-scrubbed |
| Proof panels | Slow push-in (scale 1.14 → 1) as each panel passes | scroll-linked |
| Sculpture camera | Damped keyframes per chapter | λ ≈ 2.2 |
| Theme change | Circular View Transition from the control used | 0.9 s |
| Page change | Content rises 24 px with a soft clip | 0.8 s |

**Rules:** no scroll-jacking, no mandatory sequences and no sticky scroll sections. The only fixed elements are controls: header, chapter rail (desktop), Control Center and the phone conversion bar. Under reduced motion everything is static and the intensity becomes Essential.

## 7. Sound (V4 revision)
The procedural engine is kept (`lib/audio.ts`) and the score was revised:
- All arpeggio loops and electronic pulses were removed.
- Chapters differ by harmony, filter colour and room texture: hall tone for events, bright air for communications, tape-hiss band for production.
- The Proof chapter is nearly silent so the work leads.

Behaviour:
- Off by default; on only through an explicit control.
- Level persists between pages.
- Project video has its own level and ducks the soundtrack.
- No sound starts on navigation.

Not professionally produced or approved (see `SOUND-DESIGN.md`).

## 8. Themes and intensity
| Experience | Character |
|---|---|
| **Signature** (default) | Night stage, warm key light, sculpture, black Proof chapter, optional sound |
| **Editorial** | Paper white, navy ink, the same sculpture in studio light, larger type contrast, the production world as a dark "screening room" for contrast |
| System | Light OS → Editorial, dark OS → Signature |

Appearance, intensity and sound remain independent. Stored V3 preferences migrate: Light Studio → Editorial; Dark Editorial → Signature.

## 9. Mobile art direction (≤ 720 px)
- **Hero:** the sculpture is framed in the upper half by its own portrait camera rule. Below it: the word, the statement, one-line positioning and a single full-width CTA.
- **Copy:** supporting paragraphs and secondary lists are hidden on phones (they remain on the service pages); world media come before the text.
- **Proof:** panels are 88 svh tall with large titles.
- **Ecosystem:** an accordion.
- **Closing:** text starts below the sculpture on a solid plate.
- **Conversion bar:** "Start a project" appears after the hero and stays at the bottom. The Control Center moves above it.
- **Checks:** no horizontal overflow at 360, 390, 430, 768 and 1024 px in Arabic and English (automated test).
