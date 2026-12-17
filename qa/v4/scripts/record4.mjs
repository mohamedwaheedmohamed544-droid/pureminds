import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const [,, url, dir, w, h, theme, per, hold, intensity = 'full'] = process.argv;
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, isMobile: +w < 700, hasTouch: +w < 700 });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.evaluateOnNewDocument((theme, intensity) => { localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'); localStorage.setItem('pm-exp-v4', JSON.stringify({ theme, intensity })); }, theme, intensity);
let f = 0; const shot = async () => { await p.screenshot({ path: `${dir}/f${String(f++).padStart(5,'0')}.jpg`, type: 'jpeg', quality: 78 }); };
await p.goto(url, { waitUntil: 'domcontentloaded' });
const t0 = Date.now(); const stamps = [];
while (Date.now() - t0 < 12000) { stamps.push(Date.now() - t0); await shot(); if (!(await p.evaluate(() => document.documentElement.classList.contains('intro'))) && Date.now() - t0 > 1500) break; }
const introFrames = f; const introMs = Date.now() - t0;
for (let i = 0; i < 24; i++) { await new Promise(r => setTimeout(r, 80)); await shot(); }
const targets = ['chapter-02','world-events','world-campaigns','world-production','chapter-04','chapter-05','chapter-06','chapter-07','chapter-08'];
const tops = await p.evaluate((ids) => ids.map((id) => { const el = document.getElementById(id); return { id, top: el.getBoundingClientRect().top + scrollY, h: el.offsetHeight }; }), targets);
const go = (y) => p.evaluate((y) => { const l = window.__lenis; l ? l.scrollTo(y, { immediate: true }) : window.scrollTo(0, y); }, y);
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sceneAt = () => p.evaluate(() => document.documentElement.dataset.scene);
const marks = [{ scene: 'hero', frame: introFrames }]; let y = 0;
for (const t of tops) {
  let to = t.top + (t.id.startsWith('world-') ? +h * 0.35 : 0);
  const n = +per;
  for (let i = 1; i <= n; i++) { await go(y + (to - y) * ease(i / n)); await new Promise(r => setTimeout(r, 30)); await shot(); }
  y = to; marks.push({ scene: await sceneAt(), frame: f });
  if (t.id === 'chapter-04') { // travel through the full-bleed project panels
    const end = t.top + t.h - +h; const m = n * 6;
    for (let i = 1; i <= m; i++) { await go(y + (end - y) * (i / m)); await new Promise(r => setTimeout(r, 30)); await shot(); }
    y = end;
  }
  for (let i = 0; i < +hold; i++) { await new Promise(r => setTimeout(r, 40)); await shot(); }
}
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({ frames: f, introFrames, introMs, stamps, marks, errs }));
console.log(JSON.stringify({ frames: f, introFrames, introMs, marks: marks.map(m => m.scene), errs }));
await b.close();
