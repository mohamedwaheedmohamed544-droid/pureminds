# PureMinds 2027 — Immersive Bilingual Website

**From Imagination to Impact.** A production-ready Next.js website for PureMinds Creative Co.: a persistent real-time WebGL "universe" that reshapes itself chapter by chapter (Think → Create → Produce → Execute → Impact), native Arabic (RTL) and English (LTR), an interactive project-brief builder with lead categorisation, and a git-based CMS with zero running cost.

> Status: **pre-launch build.** Content comes from the *PureMinds Profile 2027* and the brand guide. Several items need PureMinds approval before public release. See `docs/CONTENT-VERIFICATION.md`.

## Quick start

```bash
npm install
npm run dev                 # http://localhost:3000  → redirects to /ar/
npm run build && npm start  # full server build (includes /api/leads)
npm run build:static        # static preview export → ./out (no server features)
npm run typecheck
node scripts/seed-content.mjs   # ⚠ regenerates /content from the profile seed (overwrites CMS edits)
```

Requirements: Node 20+ (tested on Node 22). Copy `.env.example` to `.env.local` for local lead storage.

## What's inside

| Area | Where |
| --- | --- |
| Pages (AR + EN, 57 pages per language) | `app/[locale]/…` |
| Lead intake API (validation, spam protection, rate limit) | `app/api/leads/route.ts`, `lib/leads.ts` |
| WebGL universe (single canvas, 10 particle formations) | `components/universe/*` |
| Motion system (GSAP ScrollTrigger + Lenis) | `components/ui/Motion.tsx` |
| Generative sound (Web Audio, off by default) | `lib/audio.ts` |
| Design system (tokens, type, components) | `app/globals.css`, `docs/DESIGN-SYSTEM.md` |
| Content (bilingual JSON, CMS-editable) | `content/` |
| CMS (Decap, git-based) | `public/admin/`, `docs/CMS.md` |
| Media extracted from the profile | `public/media/` |

## Documentation

- `docs/ARCHITECTURE.md` — stack, decisions, data flow, skills used
- `docs/DESIGN-SYSTEM.md` — tokens, typography, motion and 3D language
- `docs/CMS.md` — editing content without developers
- `docs/ASSET-INVENTORY.md` — available, missing and required assets
- `docs/CONTENT-VERIFICATION.md` — conflicts, gaps and claims to approve
- `docs/TESTING-REPORT.md` — QA results, accessibility, performance measurements
- `docs/DEPLOYMENT.md` — Vercel deployment and go-live checklist
- `docs/LIMITATIONS.md` — what is not done and why

## Not done without authorisation
No public deployment, no CRM/email delivery, no production infrastructure changes. Lead delivery stays **off** until `LEADS_ENABLE_DELIVERY=true` and an approved webhook are configured; until then the production API refuses submissions honestly (HTTP 503) rather than losing them silently.
