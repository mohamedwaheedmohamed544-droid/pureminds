import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage(); await p.setViewport({ width: +(process.argv[3]||390), height: 844, isMobile: +(process.argv[3]||390) < 700, hasTouch: +(process.argv[3]||390) < 1100 });
await p.evaluateOnNewDocument(() => { sessionStorage.setItem('pm-intro','1'); localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'); localStorage.setItem('pm-exp-v3', JSON.stringify({theme:'signature',intensity:'essential'})); });
await p.goto('http://127.0.0.1:8090/' + process.argv[2] + '/', { waitUntil: 'load' }); await new Promise(r => setTimeout(r, 1500));
console.log(JSON.stringify(await p.evaluate(() => {
  const out = []; const vw = document.documentElement.clientWidth;
  document.querySelectorAll('main *').forEach(el => { const r = el.getBoundingClientRect(); if (r.width && (r.right > vw + 1 || r.left < -1) && getComputedStyle(el).position !== 'fixed' && !el.closest('.showcase__track,.reality__flat,.filters__group,.kinetic,.reality__sticky,.chain')) out.push(el.tagName + '.' + el.className.toString().slice(0, 40) + ' L' + Math.round(r.left) + ' R' + Math.round(r.right)); });
  return { vw, scrollW: document.documentElement.scrollWidth, n: out.length, sample: out.slice(0, 12) };
})));
await b.close();
