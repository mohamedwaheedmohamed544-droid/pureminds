# V4 — Asset inventory and missing-assets register

The full machine-generated inventory is `content/media-manifest.json`, produced by `scripts/make-media-manifest.py` from the files themselves. It records id, URL, project, source page, ownership, resolution, format, bytes, compression, full-bleed readiness and publication status.

## Summary (measured)
- **88 assets**: 87 photographs extracted from the 2027 company profile, plus one generated map (Natural Earth, public domain, via `world-atlas`, ISC).
- **0 of 87 photographs are ≥ 1920 px wide.** The flagship covers are 760–1350 px wide. The team portrait grid is 345 × 530.
- **0 authorised project films.** Every project uses photography; `CinematicMedia` plays a film automatically once a project's JSON sets `video`.
- **No generated imagery** is used anywhere as if it were authentic. The only illustration (the World 01 line plan) is drawn as a plan, labelled "Concept", and resolves into a real photograph labelled "Delivered: [project]".
- Publication approval: **pending for every photograph.**

## Flagship assets used on the homepage
| Asset | Used in | Size | Full-bleed ready |
|---|---|---|---|
| gosh7-cover.webp | Proof 01, sculpture screen | 1258 × 707 | No |
| expo-osaka-1.webp | Proof 02, sculpture screen | 800 × 500 | No |
| cop29.webp | World 01, Proof 03, sculpture screen | 1120 × 580 | No |
| wds-2024.webp | Proof 04, sculpture screen | 760 × 540 | No |
| kaqa.webp | Proof 05, sculpture screen | 1180 × 576 | No |
| dga-launches.webp | Proof 06 | 960 × 530 | No |
| saudi-exim.webp | Proof 07 | 890 × 500 | No |
| taif-airport.webp | Proof 08 | 1350 × 430 | No |
| studio-stage.webp | World 03, Inside | 1000 × 1080 | No |
| team-grid.webp | Chapter 02 (display capped at 420 px) | 345 × 530 | No |
| team-kaqa.webp | Chapter 07 | 663 × 824 | No |

## Missing-assets register (requests to PureMinds)
| # | Needed | Why | Priority |
|---|---|---|---|
| 1 | High-resolution originals (≥ 2560 px wide) of the 8 flagship project photographs | Full-bleed panels upscale the current profile extractions 1.1–2.4× on large screens | High |
| 2 | Authorised project films (MP4 H.264 + WebM, 10–30 s loops, no burnt-in audio, plus a poster frame) for the flagship projects | Proof of Impact and the sculpture screen are built to play them | High |
| 3 | Campaign and media-center case studies (images, scope, approval) | The Communications world currently has no project cards, so no events are shown as communications work | High |
| 4 | Official logos for GlobalMind, dv Advertising Agency, WordUp Creative Studio, Heron, Kees, Think, with confirmation of each relationship (owned/partner) | The ecosystem shows names as text | Medium |
| 5 | High-resolution team and studio photography, plus behind-the-scenes footage (studio, PURE DAILY, PURE POST, pure Sound, pure Color Stage, pure Score, pure FX, pure AI Lab) | Inside PureMinds is limited to one studio photograph | Medium |
| 6 | Approved downloadable company profile (PDF) | The "Download the company profile" action is disabled until supplied | Medium |
| 7 | Any project audio cleared for web use | The sound system has a separate video bus ready | Low |
| 8 | Professional sonic identity (if desired) | Current sound is procedural and original, but not designer-produced | Low |

## Corrections made in V4
- `cop29.webp`: trimmed the bottom 80 px, which contained the top edge of a neighbouring photograph from the profile layout (1120×580 → 1120×500). No other change.
- `taif-airport.webp`: trimmed an 8 px white edge at the bottom (1350×430 → 1350×422).
- Noted, not changed: `gosh7-cover.webp` is a four-photo collage from the profile page, not a single photograph. It needs a single hero image (register item 1).
