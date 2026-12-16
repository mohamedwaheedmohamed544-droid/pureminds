import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const [,, url, dir, w, h, theme, perChapter, holdFrames, intensity='full'] = process.argv;
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, isMobile: +w < 700, hasTouch: +w < 700 });
const errs = []; p.on('pageerror', e => errs.push(e.message));
await p.evaluateOnNewDocument((theme, intensity) => { localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'); localStorage.setItem('pm-exp-v3', JSON.stringify({ theme, intensity })); }, theme, intensity);
let f = 0; const shot = async () => { await p.screenshot({ path: `${dir}/f${String(f++).padStart(5,'0')}.jpg`, type: 'jpeg', quality: 78 }); };
await p.goto(url, { waitUntil: 'domcontentloaded' });
// Genesis in real time (frames as fast as the machine allows; timestamps recorded for honest playback)
const t0 = Date.now(); const stamps = [];
while (Date.now() - t0 < 9000) { stamps.push(Date.now() - t0); await shot(); if (!(await p.evaluate(() => document.documentElement.classList.contains('intro'))) && Date.now() - t0 > 1500) break; }
const introFrames = f; const introMs = Date.now() - t0;
for (let i = 0; i < 20; i++) { await new Promise(r => setTimeout(r, 60)); await shot(); }
const tops = await p.evaluate(() => [...Array(12)].map((_, i) => { const el = document.getElementById('chapter-' + String(i + 1).padStart(2, '0')); return { top: el.getBoundingClientRect().top + scrollY, h: el.offsetHeight }; }));
const go = (y) => p.evaluate((y) => { const l = window.__lenis; l ? l.scrollTo(y, { immediate: true }) : window.scrollTo(0, y); }, y);
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const marks = [{ chapter: 1, frame: introFrames }];
let y = 0;
for (let c = 1; c < 12; c++) {
  const from = y; let to = tops[c].top; const n = +perChapter;
  if (c === 6) { // travel through the reality corridor: slow, linear through the sticky section
    const start = tops[5].top, end = tops[5].top + tops[5].h - +h, m = n * 5;
    for (let i = 1; i <= n; i++) { await go(from + (start - from) * ease(i / n)); await new Promise(r => setTimeout(r, 30)); await shot(); }
    for (let i = 1; i <= m; i++) { await go(start + (end - start) * (i / m)); await new Promise(r => setTimeout(r, 30)); await shot(); }
    y = end; marks.push({ chapter: 7, frame: f });
    const n2 = n; for (let i = 1; i <= n2; i++) { await go(y + (to - y) * ease(i / n2)); await new Promise(r => setTimeout(r, 30)); await shot(); }
    y = to; for (let i = 0; i < +holdFrames; i++) { await new Promise(r => setTimeout(r, 40)); await shot(); }
    continue;
  }
  if (c === 5) marks.push({ chapter: 6, frame: f + n });
  for (let i = 1; i <= n; i++) { await go(from + (to - from) * ease(i / n)); await new Promise(r => setTimeout(r, 30)); await shot(); }
  y = to; if (c !== 5) marks.push({ chapter: c + 1, frame: f });
  for (let i = 0; i < +holdFrames; i++) { await new Promise(r => setTimeout(r, 40)); await shot(); }
}
fs.writeFileSync(`${dir}/meta.json`, JSON.stringify({ frames: f, introFrames, introMs, stamps, marks: marks.sort((a, b) => a.chapter - b.chapter), errs }));
console.log(JSON.stringify({ frames: f, introFrames, introMs, errs }));
await b.close();
