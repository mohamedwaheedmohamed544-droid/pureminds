import puppeteer from 'puppeteer-core';
const [,, out, w, h, locale] = process.argv;
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, isMobile: +w < 700, hasTouch: +w < 700 });
await p.evaluateOnNewDocument(() => { sessionStorage.setItem('pm-intro','1'); localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'); localStorage.setItem('pm-exp-v4', JSON.stringify({ theme: 'signature', intensity: 'balanced' })); });
await p.goto(`http://127.0.0.1:8090/${locale}/`, { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 2500));
await p.evaluate(() => { const el = document.querySelectorAll('.proof__panel')[2]; const y = el.getBoundingClientRect().top + scrollY; window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); });
await new Promise(r => setTimeout(r, 2500)); await p.screenshot({ path: out, type: 'jpeg', quality: 82 }); await b.close();
