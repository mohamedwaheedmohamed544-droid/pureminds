import puppeteer from 'puppeteer-core';
const [,, out, w, h, theme, locale, scrollTo] = process.argv;
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, isMobile: +w < 700, hasTouch: +w < 700 });
const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => m.type() === 'error' && errs.push(m.text().slice(0, 200)));
await p.evaluateOnNewDocument((theme) => { sessionStorage.setItem('pm-intro','1'); localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'); localStorage.setItem('pm-exp-v4', JSON.stringify({ theme, intensity: 'full' })); }, theme);
await p.goto(`http://127.0.0.1:8090/${locale}/`, { waitUntil: 'load' });
await new Promise(r => setTimeout(r, 5500));
if (scrollTo) { await p.evaluate((id) => { const el = document.getElementById(id); const y = el.getBoundingClientRect().top + scrollY; (window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y)); }, scrollTo); await new Promise(r => setTimeout(r, 3500)); }
await p.screenshot({ path: out, type: 'jpeg', quality: 80 });
console.log(JSON.stringify({ frames: await p.evaluate(() => window.__pmFrames), errs, scene: await p.evaluate(() => document.documentElement.dataset.scene), spots: await p.$$eval('.spot', e => e.map(x => x.dataset.visible)) }));
await b.close();
