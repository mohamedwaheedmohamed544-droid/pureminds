# Testing & Performance Report

Test date: 16 Dec 2026. Environment: Linux cloud workspace, Google Chrome for Testing 158 (headless) with **SwiftShader software WebGL** (no GPU), Node 22. All numbers below were measured, not estimated. Tooling lives in the QA scripts described at the end.

## Summary
| Check | Scope | Result |
| --- | --- | --- |
| TypeScript strict typecheck | whole project | ✅ 0 errors |
| Static build | 114 pages + 404 | ✅ |
| Server build | incl. `/api/leads` | ✅ |
| Internal links & assets | 119 HTML files, 221 unique internal URLs | ✅ 0 broken (1 found and fixed: GOSH7 gallery image) |
| Console / network errors | every page, 115 loads (⅓ with WebGL, ⅔ `?nogl`) | ✅ 0 |
| axe-core (WCAG 2.0/2.1/2.2 A+AA + best practice) | every page | ✅ 0 violations (fixed: language-link label, heading order, chip/button contrast, SVG node names) |
| Functional browser tests | 31 assertions | ✅ 31/31 |
| Lead API security tests | 7 cases | ✅ 7/7 |
| End-to-end brief submission (server build) | browser → API → stored lead | ✅ |
| Lighthouse | 7 page/device runs | see below |

## Functional tests (31/31 pass)
Brief builder: empty-step blocking, focus moved to first invalid control, live capability recommendations, step progression, required-field errors, invalid email, consent required, review summary, preview submission with reference and honest "no data sent" notice, lead categorisation (integrated, tier). Contact: `?topic` prefill, Arabic error messages. Keyboard: first Tab reaches skip link, menu opens with focus inside, focus trapped, Escape closes and restores focus, ecosystem nodes navigable with arrow keys. i18n: language switch keeps the page, `dir=rtl lang=ar`, root redirect honours stored language, hreflang present. Work: category filter (32 → 8), empty category shows honest state. Reduced motion: no smooth-scroll hijack, content visible, static 3D. Review mode visible only with `?review`. No-WebGL: fully usable, no canvas. Resources: single persistent canvas; JS heap 9.0 MB → 9.5 MB after 16 client-side route changes.

**Defects found and fixed during QA:** focus was moved to `<main>` on first load (Tab skipped the skip link); focus-to-error targeted a non-focusable group; trailing-slash 308 on the API path; brand cyan with white text failed contrast (3.15:1 → navy text 5.46:1); consent banner became the mobile LCP element; Arabic font swap caused CLS; mobile menu button lost its accessible name; missing gallery image; split headlines dropped word spaces.

## Lead API security (server build)
| Case | Expected | Result |
| --- | --- | --- |
| Submitted < 4 s after load | 400 too_fast | ✅ 400 |
| Honeypot filled | silently accepted, not stored | ✅ 200 `{"id":"ok"}`, nothing stored |
| Invalid payload | 422 with field list | ✅ 422 (10 fields listed) |
| Executable attachment | 422 file_rejected | ✅ 422 |
| Valid brief + PDF | 200, id, category | ✅ `PM-20261216-…`, tier A, integrated |
| 6th request in 10 min from one IP | 429 | ✅ 429 |
| No delivery destination configured | 503 (never pretend success) | ✅ 503 delivery_not_configured |
Security headers verified on responses: X-Content-Type-Options, Referrer-Policy, X-Frame-Options, Permissions-Policy. `/` → 307 `/ar/`.

## Performance (Lighthouse 12, static build, simulated throttling)
| Page | Perf | A11y | Best pr. | SEO | LCP | CLS | TBT | FCP |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ar (desktop) | 100 | 100 | 100 | 100 | 0.3 s | 0.036 | 50 ms | 0.3 s |
| ar (mobile) | 83 | 100 | 100 | 100 | 1.4 s | 0.034 | 580 ms | 1.4 s |
| ar/start-a-project (mobile) | 99 | 100 | 100 | 100 | 1.1 s | 0 | 100 ms | 1.1 s |
| en (desktop) | 100 | 100 | 100 | 100 | 0.3 s | 0 | 40 ms | 0.3 s |
| en (mobile) | 82 | 100 | 100 | 100 | 1.4 s | 0 | 610 ms | 1.4 s |
| en/footprint (mobile) | 87 | 98 | 100 | 100 | 1.1 s | 0 | 430 ms | 1.1 s |
| en/work/cop29-saudi-pavilion (mobile) | 86 | 100 | 100 | 100 | 2.1 s | 0 | 380 ms | 1.1 s |

Targets: **LCP ≤ 2.5 s — met on all runs** (1.1–2.1 s mobile, 0.3 s desktop). **CLS ≤ 0.1 — met** (max 0.036). **INP ≤ 200 ms — cannot be measured in the lab**; INP is a field metric. The lab proxy (TBT) is 380–610 ms on throttled mobile homepages, mostly GSAP/Lenis + three.js parse after idle. Desktop TBT 40–50 ms. Field INP should be confirmed with real-user monitoring (e.g. Vercel Speed Insights) after launch.

Bundle (gzip): three.js/R3F chunk 245 KB (lazy, loaded after idle; never on the critical path), React DOM 72 KB, GSAP+Lenis ≈ 55 KB. Media: 93 WebP files, 9.6 MB total, lazy-loaded below the fold.

**Caveat:** software WebGL makes the 3D layer slower here than on any real GPU; frame-rate numbers from this environment are not representative, so none are reported. Real-device testing (iPhone 12+, mid-range Android, Safari, Firefox) is still required — see LIMITATIONS.

## Not tested (requires access we did not have)
Safari/WebKit and Firefox engines, physical mobile devices and GPUs, screen readers (VoiceOver/NVDA) beyond automated checks, CMS login against a real Git provider, webhook delivery to a real CRM, field Core Web Vitals.

## QA scripts
Browser automation with puppeteer-core + Chrome; axe-core 4.x; Lighthouse 12. Scripts: link checker (Python), `crawl.mjs` (console + axe on all pages), `func.mjs` (31 functional assertions), `api.sh` (curl security cases). They are included under `qa/`.

---

# V3 — PureMinds Universe (branch `v3-universe`)

All results below were produced by the scripts in `qa/v3/scripts/` against the static export (`STATIC_EXPORT=1`), served locally, using headless Chrome with software WebGL.

| Suite | Result | Evidence |
|---|---|---|
| V3 functional + a11y (themes × languages, system theme, theme switch/persistence, 4 intensity modes, Genesis ×7, audio ×5, Control Center keyboard, empty categories, chapter deep link) | **42 / 42 pass** | `qa/v3/functional-v3.txt` |
| V1 regression suite | **31 / 31 pass** (2 assertions updated to intended V3 behaviour, see below) | `qa/v3/functional-v1-regression.txt` |
| Crawl: console + network errors, axe WCAG 2.0/2.1/2.2 A+AA + best practice | **115 pages, 0 errors, 0 violations** | `qa/v3/crawl-summary.txt` |
| Horizontal overflow (390/768/1024/1280, AR+EN) | scrollWidth = viewport at every width | `qa/v3/scripts/measure.mjs` |
| Lighthouse | see `docs/V3-SCORECARD.md` | `qa/v3/lighthouse-summary.json` |
| Visual journeys (12 chapters + Genesis) | 5 captures, 0 page errors | `qa/v3/screens/` |
| Recordings | desktop EN journey (with sound), mobile AR journey (with sound), theme transitions | delivered separately (too large for git) |

**V1 assertions changed on purpose**
1. *"Empty category shows honest empty state"* → empty categories are now hidden from public filters (V3 requirement).
2. *"Reduced motion: WebGL still renders static scene"* → reduced motion now selects Essential intensity (static art, no WebGL). Visitors can still choose Balanced in the Control Center.

**Bugs found and fixed during V3 testing**
- Hydration mismatch (React #418): the Control Center rendered the Fullscreen button only on the client. React then re-rendered the whole root, which removed `html.intro`, so Genesis never showed in production. Fixed by mounting the button after hydration.
- The Control Center panel was always visible (`[hidden]` overridden by `display: grid`).
- Contrast: teal figure on Light Studio (2.29:1 → 4.4:1); filter count numbers in Light and Editorial (3.36/3.91:1 → ≥ 4.5:1).
- Light Studio logo tinted by a CSS filter → swapped for the official navy logo file.
- Mobile: page 20 px wider than the viewport (default `<figure>` margin), which shifted the Arabic layout → fixed, plus `overflow-x: clip` guard.
- Auto intensity was too aggressive on 2-core machines (Essential) → Essential now requires ≤ 2 cores **and** ≤ 2 GB.
