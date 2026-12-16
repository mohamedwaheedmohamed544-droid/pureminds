# Content Management (Decap CMS)

**Why Decap:** git-based, open source, no database and no monthly fee; content stays as reviewed JSON in the repository; built-in editorial workflow (Draft → In review → Ready → Published) and bilingual editing (Arabic + English side by side). Alternatives evaluated: Sanity / Contentful (excellent, but recurring cost and a second system to secure), Payload (self-hosted DB required). Decap fits the brief's "no unnecessary operational costs" for a marketing team editing a few dozen records.

## What the team can edit
Projects & case studies (title, client, category, sector, year, location, scope, challenge, objectives, creative approach, execution, verified outcomes, cover, gallery, video, verification status, published/featured/order) · Company (positioning, statement, about, contact, approved profile PDF, figures with verification) · Capabilities · Ecosystem companies · Leadership · Awards & certifications. Values, locations, categories and legal texts are JSON files in `content/` and can be added to `public/admin/config.yml` the same way. Insights and Careers are designed as empty states; adding folder collections for them is a small config change.

## Rules built into the site
- A case-study section only appears when its field is filled. Empty = not published.
- `published: false` hides a project everywhere.
- Figures marked `conflict` are not shown on the About stats row.
- `?review` on any page shows editorial notes (verification status, missing fields) — visitors never see them.

## Local editing (no login)
```bash
npx decap-server     # in the project root
npm run dev          # then open http://localhost:3000/admin/
```

## Go-live setup (needs PureMinds IT)
1. Host the repository on GitHub (or GitLab/Bitbucket) and set `backend.repo` in `public/admin/config.yml`.
2. Enable authentication: on Netlify use Identity + Git Gateway; on Vercel use a GitHub OAuth app with a small OAuth proxy (e.g. `decap-cms-oauth` provider) — requires creating OAuth credentials.
3. Each publish commits to the repo → Vercel rebuilds automatically (≈1–2 min).

## Media
Upload to `public/media/uploads`. Use JPEG/WebP ≤ 1600px wide; the site uses WebP for all current photography. Video: host MP4/HLS on a CDN or Vercel Blob and paste the URL into the project's `video` field (player and controls to be added with the first real video).
