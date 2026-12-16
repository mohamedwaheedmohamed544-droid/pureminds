# PureMinds Universe V3 — Scorecard with Evidence

Every row links to evidence in this repo (`qa/v3/…`) or to a reproducible script (`qa/v3/scripts/…`). "Not done" items are stated as not done.

| # | Requirement (brief) | Status | Evidence |
|---|---|---|---|
| 1 | Genesis loader: real progress, skip, timeout, replay, seamless hero entry | ✅ Done | `functional-v3.txt` (7 Genesis tests); intro 2.7–3.1 s measured in captures; `screens/sheet-*.jpg` frame 00; journey videos |
| 2 | Creative Nucleus signature visual (not a generic sphere) | ✅ Done | Instanced light-blade nucleus, 13 forms; `screens/sheet-d-*.jpg` |
| 3 | Cinematic scroll with master camera timeline | ✅ Done | Per-chapter camera keyframes + corridor travel (`components/universe/shapes.ts` `CAMERA`); journey videos |
| 4 | 12-chapter homepage | ✅ Done | Scene state for all 12 chapters verified in 5 captures (EN/AR × desktop/mobile × 3 themes) |
| 5 | Imagination → Reality corridor with real projects | ✅ Done | 12 real project photographs; DOM captions follow the WebGL geometry; Essential fallback = horizontal gallery |
| 6 | Layered audio system + motif + chapter soundscapes + controls, off by default | ✅ Done | `docs/SOUND-DESIGN.md`; `functional-v3.txt` (5 audio tests); `audio/*.mp3` (15 offline renders of the engine) |
| 7 | Three art-directed themes + System, no flash, no reload | ✅ Done | `functional-v3.txt` (applied before paint ×6, system ×2, switch without reload, persistence); theme-transition video |
| 8 | Independent intensity (Full / Balanced / Essential), auto-detected | ✅ Done | `functional-v3.txt` (4 intensity tests) |
| 9 | Experience Control Center | ✅ Done | Keyboard and axe tests with the panel open, all 3 themes × 2 languages |
| 10 | Chapter rail + creative navigation | ✅ Done | Deep-link test (`#chapter-08` → rail 08 active) |
| 11 | Arabic fidelity + content source matrix; no invented slogans | ✅ Done, approval pending | `docs/CONTENT-SOURCE-MATRIX.md`. Three unsourced lines were removed (see matrix) |
| 12 | Word-level (not letter-level) Arabic animation | ✅ Done | `Split` splits words; no letter splitting in Arabic |
| 13 | Hide empty portfolio categories | ✅ Done | `functional-v3.txt` + V1 regression test updated |
| 14 | Mobile-specific experience | ✅ Done | Balanced tier, touch-drag, scene dimmed behind copy, no horizontal overflow at 390/768/1024/1280 (AR+EN); `screens/sheet-m-*.jpg` |
| 15 | Accessibility WCAG 2.2 AA | ✅ Automated checks pass | axe (wcag2a/aa, 21a/aa, 22aa): 0 violations on 115 pages + 6 theme/language combinations with the panel open. Lighthouse a11y 100. **No manual screen-reader audit done.** |
| 16 | CMS maintained | ✅ Unchanged from V1 | Decap config untouched; new company fields seeded from `scripts/seed-content.mjs` |
| 17 | Reference study, honest inspection flags | ✅ Done | `docs/REFERENCE-STUDY.md` (3 inspected as text only; 10 not inspected) |
| 18 | Browser testing with screenshots + recordings | ✅ Done | 5 journey sheets; 3 videos (desktop EN journey with sound, mobile AR journey with sound, theme transitions) |
| 19 | Performance report | ⚠️ Partly met | See below |
| 20 | Functional preview URL on a reversible branch; production untouched | ✅ Branch pushed | `v3-universe` branch; `main` and the production deployment unchanged |

## Performance (lab, honest)
Lighthouse 12, headless Chrome with **software WebGL (SwiftShader), no GPU**, 2-core VM.

| Page | Perf | A11y | BP | SEO | LCP | CLS | TBT |
|---|---|---|---|---|---|---|---|
| /en/ mobile | 63–64 | 100 | 100 | 100 | 1.7 s | 0.001–0.046 | 1.7–2.0 s |
| /ar/ mobile | 64–66 | 100 | 100 | 100 | 1.7 s | 0.012 | 1.5–1.8 s |
| /en/ desktop | 82–91 | 100 | 100 | 100 | 0.4 s | 0.001 | 160–290 ms |
| /ar/ desktop | 82–86 | 100 | 100 | 100 | 0.4 s | 0.061–0.067 | 230–280 ms |
| /en/ mobile, WebGL off | 81–86 | — | — | — | 1.7 s | 0 | 460–680 ms |

- LCP and CLS meet "good" thresholds everywhere.
- **Mobile TBT does not meet the < 200 ms target in this lab.** Most of it is the 3D scene being rasterised in software on the CPU. A real phone renders WebGL on its GPU, but scene setup (shader compile, geometry) still costs CPU there.
- **Real-device measurement is still needed** before launch: mid-range Android and iPhone, field INP.
- Mitigations already in place:
  - Balanced tier on touch devices.
  - Canvas deferred to idle time.
  - Adaptive DPR.
  - Rendering stops when the tab is hidden.
  - No React re-render per scroll frame.
  - Essential tier has no WebGL at all.

## Not done / out of scope in this pass
- No manual assistive-technology audit (NVDA/VoiceOver), no user testing, no sound-designer review.
- Brand approval of every type 3/5 string in the content matrix.
- Production deployment (not authorised); `main` untouched.
