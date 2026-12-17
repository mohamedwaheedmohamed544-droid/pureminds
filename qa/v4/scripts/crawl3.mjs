import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const axe = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const root = '/home/claude/gh-pureminds/out';
const pages = [];
(function walk(d) { for (const f of fs.readdirSync(d)) { const p = d + '/' + f; if (fs.statSync(p).isDirectory()) { if (!['_next','media','brand','admin','404'].includes(f)) walk(p); } else if (f === 'index.html' && d !== root) pages.push(d.slice(root.length) + '/'); } })(root);
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const results = []; const vio = {};
for (const [i, path] of pages.entries()) {
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 });
  const errs = [];
  p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  p.on('pageerror', e => errs.push('pageerror ' + e.message));
  p.on('response', r => { if (r.status() >= 400) errs.push(r.status() + ' ' + r.url()); });
  await p.evaluateOnNewDocument(() => { localStorage.setItem('pm-consent', '{"analytics":false,"ts":1}'); sessionStorage.setItem('pm-intro','1'); });
  await p.goto('http://127.0.0.1:8090' + path + (i % 3 ? '?nogl' : ''), { waitUntil: 'load' });
  await new Promise(r => setTimeout(r, 1200));
  await p.addScriptTag({ content: axe });
  const r = await p.evaluate(async () => { const res = await axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa','best-practice'] }); return res.violations.map(v => ({ id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes[0]?.target?.join(' '), html: v.nodes[0]?.html?.slice(0,140) })); });
  r.forEach(v => { vio[v.id] ??= { impact: v.impact, pages: 0, nodes: 0, sample: v.sample, html: v.html, first: path }; vio[v.id].pages++; vio[v.id].nodes += v.n; });
  results.push({ path, errs: [...new Set(errs)] });
  await p.close();
}
await b.close();
const withErr = results.filter(r => r.errs.length);
console.log('pages crawled', results.length, '| pages with console/network errors', withErr.length);
withErr.slice(0, 8).forEach(r => console.log(' ', r.path, r.errs.slice(0, 3)));
console.log('axe violations by rule:'); console.log(JSON.stringify(vio, null, 1));
fs.writeFileSync('crawl-v3.json', JSON.stringify({ results, vio }, null, 1));
