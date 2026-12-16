import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const axe = fs.readFileSync('node_modules/axe-core/axe.min.js','utf8');
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
for (const u of ['/en/','/ar/','/en/ecosystem/','/ar/ecosystem/']) {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 });
  await p.evaluateOnNewDocument(() => localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'));
  await p.goto('http://127.0.0.1:4173'+u,{waitUntil:'load'}); await new Promise(r=>setTimeout(r,4000));
  await p.addScriptTag({content:axe});
  const v = await p.evaluate(async()=> (await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']})).violations.map(v=>v.id+':'+v.nodes.length));
  console.log(u, v.length ? v : 'no violations'); await p.close();
}
await b.close();
