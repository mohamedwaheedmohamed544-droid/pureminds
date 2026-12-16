// Static preview build: exports the site to ./out without server features.
// The lead API route is temporarily moved aside (route handlers with POST cannot be statically exported).
import { execSync } from "node:child_process";
import { existsSync, renameSync, writeFileSync } from "node:fs";
const api = "app/api", parked = "_api_parked";
if (existsSync(api)) renameSync(api, parked);
try {
  execSync(process.env.DEBUG_BUILD ? "npx next build --debug-prerender" : "npx next build", { stdio: "inherit", env: { ...process.env, STATIC_EXPORT: "1", NEXT_TELEMETRY_DISABLED: "1" } });
  // Root: send visitors to their stored language, otherwise Arabic.
  writeFileSync("out/index.html", `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>PureMinds | بيورمايندز</title><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="alternate" hreflang="ar" href="/ar/"><link rel="alternate" hreflang="en" href="/en/"><script>var l='ar';try{l=localStorage.getItem('pm-locale')||((navigator.language||'').slice(0,2)==='en'?'en':'ar')}catch(e){}location.replace('./'+l+'/')</script><meta http-equiv="refresh" content="0;url=./ar/"></head><body style="background:#020b16"><a href="./ar/">العربية</a> · <a href="./en/">English</a></body></html>`);
  const nf = `<!doctype html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>404 | PureMinds</title><link rel="icon" href="/brand/favicon.png"><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#020b16;color:#f4f7fa;font-family:system-ui,sans-serif;text-align:center}a{display:inline-block;margin:8px;padding:14px 22px;background:#009ade;color:#001c38;font-weight:700;text-decoration:none}img{height:28px;margin-bottom:32px}</style></head><body><main><img src="/brand/pureminds-logo-white.png" alt="PureMinds"><h1>الصفحة غير موجودة · Page not found</h1><p><a href="/ar/">الرئيسية</a><a href="/en/" lang="en">Home</a></p></main></body></html>`;
  writeFileSync("out/404.html", nf); writeFileSync("out/_not-found/index.html", nf);
} finally {
  if (existsSync(parked)) renameSync(parked, api);
}
