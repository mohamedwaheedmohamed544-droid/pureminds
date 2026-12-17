import puppeteer from 'puppeteer-core';
import fs from 'node:fs';
const axe = fs.readFileSync('node_modules/axe-core/axe.min.js', 'utf8');
const B = 'http://127.0.0.1:8090';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required'] });
const results = []; const ok = (name, pass, info='') => { results.push({ name, pass: !!pass, info }); };
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
async function page({ prefs, intro = false, w = 1280, h = 800, reduced = false } = {}) {
  const p = await b.newPage(); await p.setViewport({ width: w, height: h });
  p._errs = []; p.on('pageerror', e => p._errs.push(e.message)); p.on('console', m => m.type() === 'error' && p._errs.push(m.text()));
  if (reduced) await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.evaluateOnNewDocument((prefs, intro) => { localStorage.setItem('pm-consent', '{"analytics":false,"ts":1}'); if (prefs) localStorage.setItem('pm-exp-v4', JSON.stringify(prefs)); if (!intro) sessionStorage.setItem('pm-intro', '1'); }, prefs, intro);
  return p;
}
const runAxe = async (p) => { await p.addScriptTag({ content: axe }); return p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a','wcag2aa','wcag21a','wcag21aa','wcag22aa'] })).violations.map(v => `${v.id}(${v.nodes.length}) ${v.nodes[0]?.target?.join(' ')}`)); };

// 1 Themes × locales: pre-paint attribute, no flash, axe on home with panel open
for (const theme of ['signature', 'editorial']) for (const loc of ['ar', 'en']) {
  const p = await page({ prefs: { theme, intensity: 'essential' } });
  await p.goto(`${B}/${loc}/`, { waitUntil: 'domcontentloaded' });
  const early = await p.evaluate(() => document.documentElement.dataset.theme);
  await p.waitForNetworkIdle({ idleTime: 500 }).catch(()=>{}); await sleep(800);
  await p.click('.cc__btn'); await sleep(400);
  const v = await runAxe(p);
  ok(`theme ${theme}/${loc}: applied before paint`, early === theme, early);
  ok(`theme ${theme}/${loc}: axe (WCAG 2.2 AA) with control center open`, v.length === 0, v.join('; '));
  ok(`theme ${theme}/${loc}: no runtime errors`, p._errs.length === 0, p._errs.join('|').slice(0,200));
  await p.close();
}
// 2 System theme follows OS scheme
for (const [scheme, want] of [['light', 'editorial'], ['dark', 'signature']]) {
  const p = await page({ prefs: { theme: 'system', intensity: 'essential' } });
  await p.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]);
  await p.goto(`${B}/en/`, { waitUntil: 'domcontentloaded' });
  ok(`system theme follows OS ${scheme}`, await p.evaluate(() => document.documentElement.dataset.theme) === want);
  await p.close();
}
// 3 Theme switch through control center: no reload, persisted
{
  const p = await page({ prefs: { theme: 'signature', intensity: 'balanced' } });
  await p.goto(`${B}/en/`, { waitUntil: 'load' }); await sleep(1200);
  await p.evaluate(() => { window.__marker = 1; });
  await p.click('.cc__btn'); await sleep(300);
  await p.click('.cc__theme--editorial input'); await sleep(1300);
  const st = await p.evaluate(() => ({ t: document.documentElement.dataset.theme, m: window.__marker, saved: JSON.parse(localStorage.getItem('pm-exp-v4')).theme }));
  ok('theme switch: applied without reload', st.t === 'editorial' && st.m === 1, JSON.stringify(st));
  ok('theme switch: persisted', st.saved === 'editorial');
  await p.close();
  const q = await page({ prefs: null }); await q.goto(`${B}/en/about/`, { waitUntil: 'domcontentloaded' });
  const t2 = await q.evaluate(() => document.documentElement.dataset.theme);
  ok('theme persists across pages', t2 === 'editorial', String(t2)); await q.close();
}
// 4 Intensity modes
for (const [pref, reduced, canvas] of [['full', false, true], ['balanced', false, true], ['essential', false, false], ['auto', true, false]]) {
  const p = await page({ prefs: { theme: 'signature', intensity: pref }, reduced });
  await p.goto(`${B}/en/`, { waitUntil: 'load' }); await sleep(2500);
  const s = await p.evaluate(() => ({ i: document.documentElement.dataset.intensity, c: !!document.querySelector('.universe canvas'), art: getComputedStyle(document.querySelector('.universe__art') || document.body).display }));
  ok(`intensity ${pref}${reduced ? ' + reduced motion' : ''}: ${canvas ? 'WebGL canvas' : 'static art, no canvas'}`, s.c === canvas && (canvas || s.art === 'block'), JSON.stringify(s));
  await p.close();
}
// 5 Genesis loader: shown first visit, real progress, skip, replay, not on reduced motion
{
  const p = await page({ intro: true, prefs: { theme: 'signature', intensity: 'balanced' } });
  await p.goto(`${B}/en/`, { waitUntil: 'domcontentloaded' });
  const on = await p.evaluate(() => document.documentElement.classList.contains('intro'));
  ok('genesis: shown on first visit', on);
  await p.waitForSelector('.genesis .chip'); await sleep(300);
  const pct0 = await p.$eval('.genesis__pct .num', e => +e.textContent);
  const btns = await p.$$('.genesis__btns .chip'); await btns[1].click(); // skip
  await sleep(1400);
  const off = await p.evaluate(() => ({ cls: document.documentElement.classList.contains('intro'), ss: sessionStorage.getItem('pm-intro') }));
  ok('genesis: skip ends intro and remembers it for the session', !off.cls && off.ss === '1', JSON.stringify({ pct0, ...off }));
  await p.reload({ waitUntil: 'domcontentloaded' });
  ok('genesis: not shown again in same session', !(await p.evaluate(() => document.documentElement.classList.contains('intro'))));
  await sleep(1500);
  await p.click('.cc__btn'); await sleep(300);
  const replay = await p.$$eval('.cc__row .chip, .cc__row button', els => els.findIndex(e => /Replay/i.test(e.textContent)));
  const rb = (await p.$$('.cc__row .chip, .cc__row button'))[replay]; await rb.click(); await sleep(400);
  ok('genesis: replay from control center', await p.evaluate(() => document.documentElement.classList.contains('intro')));
  await p.waitForFunction(() => !document.documentElement.classList.contains('intro'), { timeout: 9000 }).then(() => ok('genesis: completes on real progress (≤7s timeout)', true)).catch(() => ok('genesis: completes on real progress (≤7s timeout)', false));
  await p.close();
  const r = await page({ intro: true, prefs: { theme: 'signature', intensity: 'auto' }, reduced: true });
  await r.goto(`${B}/en/`, { waitUntil: 'domcontentloaded' });
  ok('genesis: skipped under reduced motion', !(await r.evaluate(() => document.documentElement.classList.contains('intro'))));
  await r.close();
  const n = await page({ intro: true, prefs: { theme: 'signature', intensity: 'full' } });
  await n.goto(`${B}/ar/`, { waitUntil: 'domcontentloaded' });
  const t = await n.$eval('.genesis__btns', e => e.textContent);
  ok('genesis: Arabic labels', /تخطي المقدمة/.test(t), t);
  await n.close();
}
// 6 Audio: off by default, on via header, context runs, mix sliders persist, off again
{
  const p = await page({ prefs: { theme: 'signature', intensity: 'balanced' } });
  await p.goto(`${B}/en/`, { waitUntil: 'load' }); await sleep(1200);
  ok('audio: off by default', !(await p.evaluate(() => JSON.parse(localStorage.getItem('pm-exp-v4') || '{}').audio?.enabled)));
  await p.click('.cc__btn'); await sleep(300);
  const onBtn = await p.$$('.cc__seg input, .cc button'); // find "On" sound control by label
  const clicked = await p.evaluate(() => { const b = [...document.querySelectorAll('#cc-panel button, #cc-panel input')].find(e => /^on$/i.test((e.textContent || e.closest('label')?.textContent || '').trim()) || e.getAttribute('aria-label') === 'Sound on'); if (b) { b.click(); return true; } return false; });
  await sleep(1500);
  const a = await p.evaluate(() => ({ saved: JSON.parse(localStorage.getItem('pm-exp-v4')).audio?.enabled, sliders: document.querySelectorAll('#cc-panel input[type=range]').length }));
  ok('audio: enabled from control center and persisted', clicked && a.saved === true, JSON.stringify(a));
  ok('audio: mix sliders (master/music/ambient/interaction/video)', a.sliders >= 5, String(a.sliders));
  await p.evaluate(() => { const r = document.querySelector('#cc-panel input[type=range]'); const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set; set.call(r, '0.3'); r.dispatchEvent(new Event('input', { bubbles: true })); r.dispatchEvent(new Event('change', { bubbles: true })); });
  await sleep(400);
  ok('audio: master level persisted', Math.abs(await p.evaluate(() => JSON.parse(localStorage.getItem('pm-exp-v4')).audio.master) - 0.3) < 0.02);
  ok('audio: no runtime errors', p._errs.length === 0, p._errs.join('|').slice(0, 200));
  await p.close();
}
// 7 Control center keyboard: Escape closes and returns focus
{
  const p = await page({ prefs: { theme: 'signature', intensity: 'essential' } });
  await p.goto(`${B}/en/`, { waitUntil: 'load' }); await sleep(800);
  await p.focus('.cc__btn'); await p.keyboard.press('Enter'); await sleep(300);
  const open = await p.$eval('#cc-panel', e => !e.hidden);
  await p.keyboard.press('Escape'); await sleep(200);
  const st = await p.evaluate(() => ({ hidden: document.getElementById('cc-panel').hidden, focus: document.activeElement?.className }));
  ok('control center: opens with keyboard, Escape closes, focus returns', open && st.hidden && /cc__btn/.test(st.focus), JSON.stringify(st));
  await p.close();
}
// 8 Empty categories hidden in public filters
{
  const p = await page({ prefs: { theme: 'signature', intensity: 'essential' } });
  await p.goto(`${B}/en/work/`, { waitUntil: 'load' }); await sleep(800);
  const chips = await p.$$eval('.filters .chip, [role=group] .chip', els => els.map(e => e.textContent.trim()));
  const empty = chips.filter(c => /\b0\b\s*$/.test(c) || /\(0\)/.test(c));
  ok('portfolio: no empty category in public filters', empty.length === 0, empty.join(', '));
  await p.close();
}
// 9 Chapter rail + deep link
{
  const p = await page({ prefs: { theme: 'signature', intensity: 'balanced' } });
  await p.goto(`${B}/en/#chapter-05`, { waitUntil: 'load' }); await sleep(2500);
  const s = await p.evaluate(() => ({ scene: document.documentElement.dataset.scene, active: document.querySelector('.rail li.is-active .rail__n')?.textContent }));
  ok('deep link to chapter + rail highlights it', s.scene === 'ecosystem' && s.active === '05', JSON.stringify(s));
  await p.close();
}

// 10 V3 → V4 preference migration
{
  const p = await b.newPage(); await p.setViewport({ width: 1280, height: 800 });
  await p.evaluateOnNewDocument(() => { localStorage.removeItem('pm-exp-v4'); localStorage.setItem('pm-exp-v3', JSON.stringify({ theme: 'light', intensity: 'essential' })); sessionStorage.setItem('pm-intro','1'); localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'); });
  await p.goto(`${B}/en/`, { waitUntil: 'domcontentloaded' });
  ok('V3 "Light Studio" preference migrates to Editorial', await p.evaluate(() => document.documentElement.dataset.theme) === 'editorial');
  await p.close();
}
// 11 Sculpture: renders in its chapters only; stops elsewhere; never on internal pages; hotspots are real links
{
  const p = await page({ prefs: { theme: 'signature', intensity: 'balanced' } });
  await p.goto(`${B}/en/`, { waitUntil: 'load' }); await sleep(4000);
  const go = (id) => p.evaluate((id) => { const y = document.getElementById(id).getBoundingClientRect().top + scrollY; window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }, id);
  const low = await p.evaluate(() => document.documentElement.dataset.lowpower === '1');
  const f0 = await p.evaluate(() => window.__pmFrames || 0);
  if (low) { await p.evaluate(() => { const y = innerHeight * 0.3; window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : scrollTo(0, y); }); }
  await sleep(1500); const f1 = await p.evaluate(() => window.__pmFrames || 0);
  ok(`sculpture renders in the hero${low ? ' (low-power mode: redraws on scroll only)' : ''}`, f1 > f0, `${f0}→${f1}`);
  if (low) { const i0 = await p.evaluate(() => window.__pmFrames); await sleep(2000); const i1 = await p.evaluate(() => window.__pmFrames); ok('low-power mode: no idle redraws', i1 === i0, `${i0}→${i1}`); }
  await go('chapter-04'); await sleep(2000); const g0 = await p.evaluate(() => window.__pmFrames); await sleep(2000); const g1 = await p.evaluate(() => window.__pmFrames);
  ok('sculpture stops rendering outside its chapters (GPU idle)', g1 === g0, `${g0}→${g1}`);
  const h0 = await p.evaluate(() => window.__pmFrames); await go('chapter-08'); await sleep(2500); const h1 = await p.evaluate(() => window.__pmFrames);
  ok('sculpture resumes in the closing chapter', h1 > h0, `${h0}→${h1}`);
  const spots = await p.$$eval('.spot', (e) => e.map((a) => a.getAttribute('href') + '|' + a.textContent.trim()));
  ok('hero hotspots are labelled links to the three worlds', spots.length === 3 && spots.every((x) => /^#world-/.test(x) && x.split('|')[1].length > 5), spots.join(', '));
  await p.close();
  const q = await page({ prefs: { theme: 'signature', intensity: 'full' } });
  await q.goto(`${B}/en/about/`, { waitUntil: 'load' }); await sleep(2500);
  ok('no WebGL canvas on internal pages', !(await q.$('.universe canvas')));
  await q.close();
}
// 12 Proof of Impact: 8 flagship projects, each with a case-study link and real cover
{
  const p = await page({ prefs: { theme: 'signature', intensity: 'essential' } });
  await p.goto(`${B}/ar/`, { waitUntil: 'load' }); await sleep(800);
  const r = await p.$$eval('.proof__panel', (els) => els.map((e) => ({ link: e.querySelector('a[href*="/work/"]')?.getAttribute('href'), img: e.querySelector('img')?.getAttribute('src') })));
  ok('proof of impact: 8 full-bleed projects with case links and authentic covers', r.length === 8 && r.every((x) => x.link && /^\/media\//.test(x.img || '')), JSON.stringify(r.slice(0, 2)));
  await p.close();
}
// 13 Mobile: conversion bar, no horizontal overflow at 360/390/430/768/1024 in both languages
for (const loc of ['ar', 'en']) for (const w of [360, 390, 430, 768, 1024]) {
  const p = await page({ prefs: { theme: 'signature', intensity: 'essential' }, w, h: w < 700 ? 800 : 1024 });
  await p.goto(`${B}/${loc}/`, { waitUntil: 'load' }); await sleep(600);
  const r = await p.evaluate(() => ({ vw: document.documentElement.clientWidth, sw: document.documentElement.scrollWidth, cta: getComputedStyle(document.querySelector('.mcta')).display }));
  ok(`layout ${loc} ${w}px: no horizontal overflow${w < 721 ? ' + mobile CTA bar' : ''}`, r.sw <= r.vw && (w > 720 || r.cta !== 'none'), JSON.stringify(r));
  await p.close();
}
await b.close();
const failed = results.filter(r => !r.pass);
results.forEach(r => console.log((r.pass ? 'PASS ' : 'FAIL ') + r.name + (r.pass ? '' : '  → ' + r.info)));
console.log(`\n${results.length - failed.length}/${results.length} passed`);
fs.writeFileSync('func4.json', JSON.stringify(results, null, 1));
