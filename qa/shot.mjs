import puppeteer from 'puppeteer-core';
const [,, url, out, w='1440', h='900', scrollTo='0', wait='3500'] = process.argv;
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h });
const logs=[]; p.on('console', m => { if (['error','warning'].includes(m.type())) logs.push(m.type()+': '+m.text()); }); p.on('pageerror', e => logs.push('pageerror: '+e.message));
await p.goto(url, { waitUntil: 'load', timeout: 60000 });
await p.evaluate(() => { try { localStorage.setItem('pm-consent', JSON.stringify({analytics:false,ts:1})); } catch {} });
await p.reload({ waitUntil: 'load' });
await new Promise(r => setTimeout(r, 1800)); if (scrollTo !== '0') { await p.evaluate(y => { const el = isNaN(+y) ? document.querySelector(y) : null; const top = el ? el.getBoundingClientRect().top + scrollY : +y; const l = window.__lenis; if (l) l.scrollTo(top, { immediate: true }); else window.scrollTo(0, top); }, scrollTo); }
await new Promise(r => setTimeout(r, +wait));
await p.screenshot({ path: out, type: 'jpeg', quality: 72 });
console.log(JSON.stringify({ scene: await p.evaluate(() => document.documentElement.dataset.scene + '/' + document.documentElement.dataset.webgl), logs }));
await b.close();
