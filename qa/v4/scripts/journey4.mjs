import puppeteer from 'puppeteer-core';
const [,, base, prefix, w='1440', h='900', theme='signature', locale='en'] = process.argv;
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new',
  args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--hide-scrollbars'] });
const p = await b.newPage(); await p.setViewport({ width: +w, height: +h, isMobile: +w < 700, hasTouch: +w < 700 });
const logs=[]; p.on('console', m => { if (m.type()==='error') logs.push(m.text().slice(0,200)); }); p.on('pageerror', e => logs.push('pageerror: '+e.message.slice(0,300)));
await p.evaluateOnNewDocument((theme, intensity) => { try { localStorage.setItem('pm-consent', JSON.stringify({analytics:false,ts:1})); localStorage.setItem('pm-exp-v4', JSON.stringify({ theme, intensity })); } catch {} }, theme, process.env.INT || 'auto');
const t0 = Date.now();
await p.goto(`${base}/${locale}/`, { waitUntil: 'domcontentloaded', timeout: 60000 });
await new Promise(r => setTimeout(r, 700));
await p.screenshot({ path: `${prefix}-00-genesis.jpg`, type: 'jpeg', quality: 70 });
const intro = await p.evaluate(() => document.documentElement.classList.contains('intro'));
await p.waitForFunction(() => !document.documentElement.classList.contains('intro'), { timeout: 15000 }).catch(()=>{});
const introMs = Date.now() - t0;
await new Promise(r => setTimeout(r, 1800));
const ids = ['chapter-01','chapter-02','world-events','world-campaigns','world-production','chapter-04','chapter-05','chapter-06','chapter-07','chapter-08'];
const res = [];
for (const id of ids) {
  await p.evaluate((id) => { const el = document.getElementById(id); let top = el.getBoundingClientRect().top + scrollY; if (id==='chapter-04') top += innerHeight*1.2; if (id.startsWith('world-')) top += innerHeight*0.45; const l = window.__lenis; if (l) l.scrollTo(top, { immediate: true }); else window.scrollTo(0, top); }, id);
  await new Promise(r => setTimeout(r, 2600));
  await p.screenshot({ path: `${prefix}-${String(ids.indexOf(id)+1).padStart(2,'0')}.jpg`, type: 'jpeg', quality: 68 });
  res.push(id+':'+await p.evaluate(() => document.documentElement.dataset.scene));
}
console.log(JSON.stringify({ intro, introMs, webgl: await p.evaluate(()=>document.documentElement.dataset.webgl), intensity: await p.evaluate(()=>document.documentElement.dataset.intensity), res, logs: logs.slice(0,15) }));
await b.close();
