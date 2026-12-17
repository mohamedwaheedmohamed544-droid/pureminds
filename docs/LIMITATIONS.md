# Limitations and Open Items

1. **Content is profile-derived and partly unverified.** 32 projects come from photo captions only; no scopes (except GOSH7), challenges or outcomes exist, so case studies show title, facts and galleries only. See `CONTENT-VERIFICATION.md`.
2. **No video.** No footage was supplied. Hover "previews" cross-fade cover → collage instead of playing video; the 30% "cinematic video" share of the brief cannot be met until footage arrives. A video player with independent audio controls should be added with the first clip.
3. **Imagery quality.** Gallery images are the profile's flattened 1920×1080 collages with captions baked in; leader portraits are small crops. Originals are needed for a premium result.
4. **3D is procedural, not modelled.** All formations are generated particle geometry (fast, original, small). There are no GLB models, so no Draco/Meshopt or texture-compression pipeline was needed yet; the studio "tour" is a labelled conceptual visualisation, not a virtual tour (no 360° imagery supplied).
5. **Benchmark study not performed by live browsing.** The ten reference studios were not opened and analysed in this session; the design draws on general knowledge of their published work. No design, code or assets were copied.
6. **Testing gaps.** Only Chromium was automated, using software WebGL. Safari/Firefox, real GPUs and phones, and manual screen-reader passes remain. Field INP is unmeasured (lab TBT 380–610 ms on throttled mobile).
7. **CMS needs credentials.** Decap is configured with a placeholder repository and works locally (`npx decap-server`); production login requires an OAuth app and repo access. Insights, Careers and legal texts are not yet CMS collections.
8. **Leads.** Delivery is disabled by design until authorised; attachments are validated but their bytes are not stored. No email notification is sent.
9. **Static preview.** The preview build has no server: forms run in a clearly labelled preview mode and no data leaves the browser.
10. **Arabic copy.** Profile Arabic is used verbatim where available; UI and some section copy was written by the web team and needs native brand-voice review, as does all English copy and the proposed Arabic rendering of the brand statement.
11. **Logo.** Only a raster wordmark was available; the white version is a programmatic recolour. An official SVG lockup is needed.
12. **Skills.** The ui-ux-pro-max search script is not installed here (checklist applied manually). Lottie, anime.js and component-library skills were intentionally not used to avoid redundant animation runtimes.


## V3 additions
- **Mobile performance:** lab TBT is 1.5–2.0 s on mobile with WebGL (software-rendered in the test VM) vs 0.46–0.68 s without. Measure on real devices before launch; if field INP is poor, make Balanced lighter or default touch devices to Essential.
- **Brand approval needed:** every type 3 (translation) and type 5 (new UI copy) row in `CONTENT-SOURCE-MATRIX.md`, including the Arabic chapter names.
- **Sound:** fully procedural and original; not reviewed by a sound designer; no listening tests.
- **References:** only 3 references were inspected, and only as page text (see `REFERENCE-STUDY.md`).
- **Accessibility:** automated checks only; no manual NVDA/VoiceOver/TalkBack audit yet.
- **Recordings** are frame-by-frame captures from a software renderer. Scroll pacing is scripted and does not show real-device frame rates.
- The `?audiolab` URL flag exposes the audio engine for offline rendering. It has no effect unless used deliberately, and it can be removed before launch.

## V4 additions
- **Homepage mobile TBT (lab):** 3.9–6.8 s with the sculpture vs 0.3 s without, measured with software WebGL. Real-device measurement is required; a phone policy decision is pending (full sculpture, still image or Essential by default).
- **Assets:** no photograph reaches 1920 px; the 8 flagship panels upscale 1.1–2.4×. No authorised project films exist yet. Communications has no case studies. Group company logos are missing.
- **Sculpture:** reviewed only in a software renderer; material and lighting tuning on real GPUs is still to do.
- **Self-assessed score:** 74/100, below the 90 target. Not an independent review.
- **Accessibility:** automated checks only.
- **Sound:** procedural and original; the demo soundtrack is an offline render that follows the logged interaction times.
