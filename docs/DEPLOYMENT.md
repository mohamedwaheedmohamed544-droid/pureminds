# Deployment Guide (not deployed — awaiting authorisation)

## Recommended: Vercel (server build)
1. Push the repository to PureMinds' Git provider.
2. Import into Vercel → Framework: Next.js. Build `npm run build`, output default. Node 20+.
3. Environment variables (Production):
   - `NEXT_PUBLIC_SITE_URL=https://www.pureminds.com.sa` (or the approved domain)
   - `LEADS_ENABLE_DELIVERY=true` **only after approval**, with `LEADS_WEBHOOK_URL` (CRM/automation endpoint) and `LEADS_WEBHOOK_SECRET` (HMAC key shared with the receiver)
   - Leave `LEADS_WRITE_LOCAL` unset in production (serverless file systems are ephemeral)
4. Domain + HTTPS in Vercel; add `www` → apex (or reverse) redirect.
5. Enable Vercel Speed Insights to collect field LCP/INP/CLS.
6. CMS auth: see `docs/CMS.md` (GitHub OAuth app needed).

Cost: Vercel Hobby is not licensed for commercial use; a Pro seat is the minimum for a company site. No database, CMS fee or third-party script cost is introduced by this build.

## Alternative: static hosting
`npm run build:static` → upload `out/` to any static host/CDN (S3+CloudFront, Netlify, Cloudflare Pages). The lead API is not available in a static build; forms then run in **preview mode** (store locally, show a notice). For production on static hosting, point the forms at a serverless function with the same contract as `app/api/leads/route.ts`.

## Webhook contract (for the CRM team)
`POST` JSON with header `x-pm-signature: hex(HMAC-SHA256(body, LEADS_WEBHOOK_SECRET))`. Body: `{ id, receivedAt, source, type: "brief"|"contact", locale, …form fields, category: { primary, capabilities[], integrated, score, tier }, attachments: [{ name, type, size }], status: "new" }`. Respond 2xx to confirm. Attachment bytes need an approved storage target (e.g. Vercel Blob/S3 with private ACL) before they can be forwarded.

## Go-live checklist
- [ ] All items in `CONTENT-VERIFICATION.md` resolved; `?review` notes cleared
- [ ] Photography and people-image permissions confirmed
- [ ] Legal texts reviewed by counsel (currently marked DRAFT)
- [ ] Lead destination approved and tested end-to-end; email notification for BD team
- [ ] Analytics/tag manager chosen; consent categories confirmed
- [ ] Real-device QA: iOS Safari, Android Chrome, desktop Safari/Firefox/Edge; VoiceOver + NVDA pass
- [ ] Domain, redirects from any old site URLs, Search Console + sitemap submitted
- [ ] Approved company profile PDF uploaded; CTA enabled

## Hosted preview under a sub-path
`npm run build:static && python3 scripts/make-preview.py out preview` produces a copy that works when served from any sub-path (relative asset URLs, per-page `<base href>`, full-page navigation). This is how the shared preview link was produced; do not use it for production.
