# PureMinds Universe V4 — Testing Report, Scorecard and Open Decisions

All results come from scripts in `qa/v4/scripts/`, run against the static export of branch `v4-cinematic-experience`, served locally and driven by headless Chrome. WebGL is **software-rendered (SwiftShader, no GPU)**. Everything here is **lab data; there is no field data**.

## 1. Functional testing
| Suite | Result | Evidence |
|---|---|---|
| V4 functional + accessibility. Covers: themes × languages with axe and the Control Center open; System theme; theme switching without reload and its persistence; V3→V4 preference migration; 4 intensity modes; Genesis ×7; audio ×5; keyboard; empty categories; deep links; sculpture renders only in chapters 01/02/08 and stops elsewhere; no canvas on internal pages; hotspot links; 8 Proof panels with case links; no overflow at 360/390/430/768/1024 in AR+EN; phone CTA bar | **53 / 53 pass** | `qa/v4/functional-v4.txt` |
| V1 regression suite. Two assertions updated to intended V4 behaviour: the ecosystem colonnade replaces the network nodes; there is no canvas on internal pages | **31 / 31 pass** (incl. form submission flow, API security, menu focus trap, heap growth bounded: 14.1 → 10.4 MB over 16 route changes) | `qa/v4/functional-v1-regression.txt` |
| Crawl: console and network errors, axe WCAG 2.0/2.1/2.2 A+AA | **115 pages, 0 errors, 0 violations** | `qa/v4/crawl-summary.txt` |
| Sound controls (offline analysis of the demo soundtrack) | RMS: 0.000 before enable, 0.051 after enable, 0.027 after the master level is lowered, 0.000 after disable | `qa/v4/sound-demo-events.json` |

**Defects found and fixed during V4 QA:**
1. Canvas fade overridden by a V3 `animation-fill-mode: both`, so the sculpture stayed visible behind content chapters.
2. Opaque black light cone (wrong blending into an alpha canvas).
3. Portal assembly stalled at low frame rates (frame-step based) → now wall-clock based.
4. Arabic phone hero word clipped ("JREMINDS").
5. Closing title unreadable over the sculpture.
6. Sculpture shown, with a black screen, on internal pages.
7. Empty accessible names on every animated headline (`empty-heading`).
8. `aria-label` on a plain `div`.
9. Editorial contrast failures (Proof chapter number, "Message" word mid-animation).
10. COP29 and Taif covers carried crop artifacts from the profile layout.
11. Continuous software rendering blocked the main thread (TBT 87–128 s on mobile) → frame-budget guard and low-power mode, plus standard materials on phones (TBT 3.9–6.8 s on mobile).

## 2. Performance — V3 vs V4 (lab)
| Page / profile | V3 Perf | V4 Perf | V3 LCP | V4 LCP | V3 CLS | V4 CLS | V3 TBT | V4 TBT |
|---|---|---|---|---|---|---|---|---|
| /en/ mobile | 63–64 | 60 | 1.7 s | 1.7 s | ≤ 0.046 | 0.001 | 1.7–2.0 s | **3.9–6.8 s** |
| /ar/ mobile | 64–66 | 60 | 1.7 s | 1.7 s | 0.012 | 0.013 | 1.5–1.8 s | **4.9–6.4 s** |
| /en/ desktop | 82–91 | 61–65 | 0.4 s | 0.4 s | 0.001 | 0 | 0.16–0.29 s | **0.77–1.5 s** |
| /ar/ desktop | 82–86 | 63–64 | 0.4 s | 0.4 s | ≤ 0.067 | 0.016 | 0.23–0.28 s | 0.86–1.07 s |
| /en/ mobile, WebGL off | 81–86 | **92** | 1.7 s | 1.7 s | 0 | 0 | 0.46–0.68 s | **0.29–0.30 s** |
| /en/about/ mobile | — | **96** | — | 1.4 s | — | 0.001 | — | 0.18 s |

Accessibility, Best Practices and SEO score 100 on every Lighthouse run.

**Reading this honestly:**
- LCP and CLS meet the targets (LCP ≤ 2.5 s, CLS ≤ 0.1).
- The page itself is lighter than V3: 0.3 s TBT without WebGL, and internal pages score 96.
- **The homepage's mobile TBT with WebGL is worse than V3 in this lab and does not meet the target.** It comes from one-time setup of the physically based sculpture (shader compilation, reflection-map generation), which a CPU-rendered lab exaggerates. On a phone with a GPU the cost will be lower, but this has **not been measured**.
- INP was not measured: it needs real interactions on real devices.

**Required before launch:** field or real-device measurement (mid-range Android, iPhone; INP, TBT). If results are poor, the switch is already built: make touch devices default to Essential, or keep the sculpture as a pre-rendered still on phones.

## 3. Accessibility
Automated only:
- axe with the WCAG 2.2 AA rule set: 0 violations on 115 pages and on the homepage in both themes × both languages with the Control Center open.
- Lighthouse a11y: 100.

Built in:
- Keyboard: menu focus trap, Control Center closes on Escape, ecosystem modules use real buttons, hotspots are links.
- Headlines carry their full text for screen readers.
- Reduced motion → Essential (static, no WebGL), video never autoplays.
- All content is available without WebGL, animation or audio.

**No manual screen-reader audit (NVDA/VoiceOver/TalkBack) has been done.** "WCAG 2.2 AA compliant" is therefore **not** claimed.

## 4. Recordings and screenshots
| Deliverable | File (delivered separately; too large for git) | How it was made |
|---|---|---|
| Desktop Arabic journey | `journey-desktop-signature-ar-with-sound.mp4` | Frame-by-frame capture, scripted scrolling; intro in real time |
| Desktop English journey | `journey-desktop-signature-en-with-sound.mp4` | same |
| Mobile Arabic journey (390 px) | `journey-mobile-signature-ar-with-sound.mp4` | same |
| Mobile English journey (390 px, Editorial) | `journey-mobile-editorial-en-with-sound.mp4` | same |
| Theme transitions | `theme-transitions-desktop-en.mp4` | Real-time screen capture (Chrome screencast, ~50 fps) |
| Sound interaction | `sound-demo-with-sound.mp4` | Real-time capture; soundtrack rendered offline by the same engine, following the logged action times |
| Before/after | `qa/v4/before-after/` (13 pairs) | V3 captures vs V4 captures at matching chapters |
| Contact sheets | `qa/v4/screens/` | Every chapter: desktop Signature EN, desktop Editorial AR, phone Signature AR, phone Editorial EN (360 px), internal pages |

All soundtracks are offline renders from the site's own engine, because a headless browser cannot record its audio output. Journey pacing is scripted, and frame rates do not represent real devices.

## 5. Weighted scorecard
These are **self-assessed** scores by the team that built V4, with the evidence for each. They are **not** an independent review and must not be read as acceptance. An independent creative review by PureMinds is required.

| Criterion | Weight | Self-assessment | Evidence | Main gap |
|---|---:|---:|---|---|
| Original creative direction | 15 | 12 | Sculpture concept, three distinct world treatments (`V4-CREATIVE-DIRECTION.md`, hero screenshots) | Sculpture form not yet reviewed by PureMinds; no designer iteration rounds |
| Brand alignment | 15 | 12 | Official palette and type; work at the sculpture's centre; tech aesthetic removed | Logos for group companies missing |
| Cinematic project presentation | 15 | 10 | 8 full-viewport panels, push-in motion, index, case links | **No authorised films; all photographs are below 1920 px** (soft at full screen) |
| Interactive 3D quality | 15 | 11 | Physically based materials, assembly reveal, aperture, hotspots, low-power guard | Only seen in a software renderer; needs GPU review and material tuning |
| Business representation | 10 | 8 | Three pillars, six-step chain, ecosystem, units, footprint, awards | Communications has no case studies yet (honest note shown) |
| Mobile experience | 10 | 7 | Phone compositions, conversion bar, overflow tests at 5 widths × 2 languages | Real-device performance unmeasured; TBT high in lab |
| Typography and hierarchy | 5 | 4 | Display scale, word-level Arabic reveals, RTL mirroring | Arabic display copy awaits native-speaker brand review |
| UX and navigation | 5 | 4 | Rail, hotspots, CTAs, no scroll-jacking, preferences persist | — |
| Performance and accessibility | 5 | 2 | 0 axe violations; LCP/CLS good | Mobile TBT fails in lab; no manual AT audit |
| Commercial conversion | 5 | 4 | CTA in header, hero, closing chapter and phone bar; brief builder preserved | Profile download disabled until an approved PDF is supplied |
| **Total** | **100** | **74** | | **Below the 90 target**: closing the gaps above (assets, real-device performance, review) is required |

## 6. Mandatory gates
| Gate | Status |
|---|---|
| No critical functional defects | Met (all suites pass) |
| No broken primary navigation | Met (115 pages crawled) |
| No uncontrolled audio | Met (off by default, explicit enable, verified silent after disable) |
| No inaccessible essential content | Met by automated checks; manual AT audit pending |
| No significant mobile layout defects | Met at the 5 tested widths × 2 languages (automated plus visual review) |
| No fabricated company information | Met: see content matrix; no events relabelled as communications work |
| No generated assets presented as authentic | Met: the only illustration is a labelled concept plan |
| No material regression | **Partly**: functions intact, but mobile TBT on the homepage regressed in the lab |
| No unresolved critical security issues | Met: API controls unchanged and the V1 security tests pass |
| No unsupported claims | Met: no performance or compliance claims are made beyond the measurements above |

## 7. Decisions for PureMinds management
1. Approve the sculpture concept, or request changes to form and materials.
2. Approve the V4 copy: brief-supplied lines, plus the native Arabic world headlines (see `CONTENT-SOURCE-MATRIX.md`).
3. Supply the assets in the `V4-ASSETS.md` register, above all high-resolution photographs and authorised films.
4. Confirm ecosystem relationships and supply logos.
5. Decide the phone 3D policy after real-device testing: full sculpture, still image, or Essential by default.
6. Authorise (or not) merging to `main` and production deployment. **Nothing has been merged or deployed to production.**
