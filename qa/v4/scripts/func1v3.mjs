import puppeteer from 'puppeteer-core';
const B = 'http://127.0.0.1:8090';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--js-flags=--expose-gc','--disable-component-update'] });
const out = [];
const ok = (name, cond, extra = '') => out.push(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? '  — ' + extra : ''}`);
const page = async (vp = { width: 1280, height: 800 }) => { const p = await b.newPage(); await p.setViewport(vp); await p.evaluateOnNewDocument(() => { sessionStorage.setItem('pm-intro','1'); localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'); }); return p; };
const wait = (ms) => new Promise(r => setTimeout(r, ms));

// 1. Brief builder: validation + full flow (EN)
{ const p = await page(); await p.goto(B + '/en/start-a-project/', { waitUntil: 'load' }); await wait(1500);
  const clickText = async (t) => p.evaluate((t) => { const el = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === t); el?.click(); return !!el; }, t);
  await clickText('Next'); await wait(200);
  ok('Brief: empty services blocked with error', await p.$eval('body', () => !!document.querySelector('#e-services')));
  ok('Brief: focus moved to invalid field', await p.evaluate(() => !!document.activeElement?.closest('[aria-invalid=true]') || document.activeElement?.getAttribute('aria-invalid') === 'true'));
  await p.evaluate(() => { [...document.querySelectorAll('.opt span')].filter(s => /Exhibitions & booth|Media & cinematic|Post-production/.test(s.textContent)).forEach(s => s.previousElementSibling.click()); });
  await wait(200);
  const recs = await p.$$eval('.rec strong', els => els.map(e => e.textContent));
  ok('Brief: live recommendations update', recs.length >= 3, recs.join(' | '));
  await clickText('Next'); await wait(300);
  ok('Brief: reached step 2', await p.evaluate(() => document.querySelector('[aria-current=step]')?.textContent.includes('Project')));
  await clickText('Next'); await wait(200);
  ok('Brief: step-2 required errors shown', await p.evaluate(() => document.querySelectorAll('.err').length >= 3));
  await p.type('#objectives', 'Design and deliver a national pavilion with a launch film.');
  await p.evaluate(() => { const r = [...document.querySelectorAll('.opt span')]; r.find(s => s.textContent === '1–3 months').previousElementSibling.click(); r.find(s => s.textContent === 'SAR 2M – 5M').previousElementSibling.click(); });
  await clickText('Next'); await wait(300);
  await p.type('#org', 'Test Authority'); await p.select('#orgType', 'government'); await p.type('#name', 'QA Tester'); await p.type('#email', 'not-an-email'); await p.type('#phone', '+966500000000');
  await clickText('Next'); await wait(200);
  ok('Brief: invalid email rejected', await p.evaluate(() => document.querySelector('#e-email')?.textContent.length > 0));
  ok('Brief: consent required', await p.evaluate(() => !!document.querySelector('#e-consent')));
  await p.click('#email', { clickCount: 3 }); await p.type('#email', 'qa@example.com');
  await p.evaluate(() => document.querySelector('.check input').click());
  await clickText('Next'); await wait(300);
  ok('Brief: review step shows summary', await p.evaluate(() => document.querySelector('.review-list')?.textContent.includes('Test Authority')));
  await clickText('Submit brief'); await wait(1200);
  const done = await p.evaluate(() => document.querySelector('[role=status]')?.textContent || '');
  ok('Brief: preview submission confirms with reference + preview notice', /PREVIEW-/.test(done) && /no data was sent/i.test(done));
  ok('Brief: stored lead categorised', await p.evaluate(() => { const k = Object.keys(sessionStorage).find(k => k.startsWith('pm-lead-')); const v = JSON.parse(sessionStorage.getItem(k)); return v.category?.integrated === true && v.category?.tier; }));
  await p.close(); }

// 2. Contact topic prefill + Arabic validation messages
{ const p = await page(); await p.goto(B + '/ar/contact/?topic=meeting', { waitUntil: 'load' }); await wait(1200);
  ok('Contact: ?topic prefill', await p.evaluate(() => [...document.querySelectorAll('.opt input')].find(i => i.checked)?.nextElementSibling.textContent === 'اجتماع تعريفي'));
  await p.evaluate(() => document.querySelector('form button[type=submit]').click()); await wait(300);
  ok('Contact (AR): Arabic error messages', await p.evaluate(() => document.querySelector('.err')?.textContent === 'هذا الحقل مطلوب'));
  await p.close(); }

// 3. Keyboard: skip link, menu focus trap, Escape
{ const p = await page(); await p.goto(B + '/en/', { waitUntil: 'load' }); await wait(1200);
  await p.keyboard.press('Tab');
  ok('Keyboard: first Tab focuses skip link', await p.evaluate(() => document.activeElement?.classList.contains('skip')));
  await p.click('.menu-btn'); await wait(500);
  ok('Menu: opens with focus inside dialog', await p.evaluate(() => document.querySelector('#site-menu').contains(document.activeElement)));
  for (let i = 0; i < 25; i++) await p.keyboard.press('Tab');
  ok('Menu: focus trapped', await p.evaluate(() => document.querySelector('#site-menu').contains(document.activeElement)));
  await p.keyboard.press('Escape'); await wait(300);
  ok('Menu: Escape closes and returns focus', await p.evaluate(() => document.querySelector('#site-menu').hidden && document.activeElement?.classList.contains('menu-btn')));
  // ecosystem nodes via keyboard
  await p.goto(B + '/en/ecosystem/', { waitUntil: 'load' }); await wait(1200);
  await p.evaluate(() => document.querySelectorAll('.eco4__head')[1].focus()); await p.keyboard.press('Enter'); await wait(300);
  ok('Ecosystem (V4 colonnade): keyboard opens a company module with its verified description', await p.evaluate(() => { const m = document.querySelectorAll('.eco4__mod')[1]; return m.querySelector('.eco4__head').getAttribute('aria-expanded') === 'true' && !m.querySelector('.eco4__body').hidden && /dv Advertising/.test(m.textContent); }));
  await p.close(); }

// 4. Language switch keeps the page, persists preference, RTL/LTR
{ const p = await page(); await p.goto(B + '/en/work/gosh7/', { waitUntil: 'load' }); await wait(1000);
  await p.click('.hdr__lang'); await wait(1500);
  ok('Language switch: same page in Arabic', p.url().endsWith('/ar/work/gosh7/'));
  ok('Arabic: dir=rtl lang=ar', await p.evaluate(() => document.documentElement.dir === 'rtl' && document.documentElement.lang === 'ar'));
  await p.goto(B + '/', { waitUntil: 'load' }); await wait(800);
  ok('Root redirect honours stored language', p.url().endsWith('/ar/'));
  ok('hreflang alternates present', await p.evaluate(() => document.querySelectorAll('link[rel=alternate][hreflang]').length >= 3));
  await p.close(); }

// 5. Work filters
{ const p = await page(); await p.goto(B + '/en/work/', { waitUntil: 'load' }); await wait(1000);
  const before = await p.$$eval('.pgrid .pcard', e => e.length);
  await p.evaluate(() => [...document.querySelectorAll('.chip')].find(c => c.textContent.startsWith('Exhibitions & Booths')).click()); await wait(300);
  const after = await p.$$eval('.pgrid .pcard', e => e.length);
  ok('Work: category filter', after < before && after > 0, `${before} → ${after}`);
  ok('Work: empty category (Media Centers) hidden from public filters (V3 requirement)', await p.evaluate(() => ![...document.querySelectorAll('.chip')].some(c => c.textContent.startsWith('Media Centers'))));
  await p.close(); }

// 6. Reduced motion + review mode + no-WebGL fallback
{ const p = await page(); await p.emulateMediaFeatures([{ name: 'prefers-reduced-motion', value: 'reduce' }]);
  await p.goto(B + '/en/', { waitUntil: 'load' }); await wait(2500);
  ok('Reduced motion: no Lenis smooth scroll', await p.evaluate(() => !window.__lenis));
  ok('Reduced motion: reveal content visible', await p.evaluate(() => getComputedStyle(document.querySelector('[data-reveal]')).visibility === 'visible'));
  ok('Reduced motion: auto intensity = Essential (static art, no WebGL) — V3 behaviour', await p.evaluate(() => document.documentElement.dataset.intensity === 'essential' && !document.querySelector('.universe canvas')));
  await p.goto(B + '/en/work/leap-2024/?review', { waitUntil: 'load' }); await wait(1200);
  ok('Review mode shows editorial gaps', await p.evaluate(() => /Unpublished \(missing\) fields/.test(document.querySelector('.review')?.textContent || '')));
  await p.goto(B + '/en/work/leap-2024/', { waitUntil: 'load' }); await wait(1200);
  ok('Review notes hidden from visitors', await p.evaluate(() => !document.querySelector('.review')));
  await p.goto(B + '/en/?nogl', { waitUntil: 'load' }); await wait(1500);
  ok('No WebGL: page fully usable, no canvas', await p.evaluate(() => !document.querySelector('.universe canvas') && document.querySelectorAll('a').length > 30));
  await p.close(); }

// 7. Resource management: one WebGL context and stable heap across SPA navigation
{ const p = await page(); await p.goto(B + '/en/', { waitUntil: 'load' }); await wait(3000);
  const heap0 = (await p.metrics()).JSHeapUsedSize;
  const routes = ['/en/work/','/en/ecosystem/','/en/footprint/','/en/people/','/en/inside/','/en/','/en/capabilities/events/','/en/about/'];
  for (let k = 0; k < 2; k++) for (const r of routes) { await p.evaluate((r) => { const a = [...document.querySelectorAll('a')].find(a => a.getAttribute('href') === r); if (a) a.click(); else location.href = r; }, r); await wait(1200); }
  await p.evaluate(() => window.gc?.()); await wait(1000);
  const heap1 = (await p.metrics()).JSHeapUsedSize;
  const onAbout = await p.evaluate(() => document.querySelectorAll('canvas').length);
  await p.evaluate(() => { const a = [...document.querySelectorAll('a')].find(a => a.getAttribute('href') === '/en/'); a ? a.click() : (location.href = '/en/'); }); await wait(2500);
  const onHome = await p.evaluate(() => document.querySelectorAll('canvas').length);
  ok('Navigation (V4): no canvas on internal pages, exactly one on the homepage after client navigation', onAbout === 0 && onHome === 1, `about=${onAbout} home=${onHome}`);
  ok('Navigation: heap growth bounded (<25 MB over 16 route changes)', heap1 - heap0 < 25e6, `${(heap0/1e6).toFixed(1)} MB → ${(heap1/1e6).toFixed(1)} MB`);
  await p.close(); }

await b.close();
console.log(out.join('\n')); console.log(`\n${out.filter(x => x.startsWith('PASS')).length}/${out.length} passed`);
