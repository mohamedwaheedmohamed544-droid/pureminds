import puppeteer from 'puppeteer-core';
const [,, prefix, w, h, theme, ...paths] = process.argv;
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--hide-scrollbars'] });
const out = {};
for (const [i, path] of paths.entries()) {
  const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, isMobile: +w < 700, hasTouch: +w < 700 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.evaluateOnNewDocument((theme) => { sessionStorage.setItem('pm-intro','1'); localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'); localStorage.setItem('pm-exp-v4', JSON.stringify({ theme, intensity: 'balanced' })); }, theme);
  await p.goto('http://127.0.0.1:8090' + path, { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 2500));
  await p.screenshot({ path: `${prefix}-${String(i).padStart(2,'0')}.jpg`, type: 'jpeg', quality: 70 }); out[path] = errs; await p.close();
}
console.log(JSON.stringify(out)); await b.close();
