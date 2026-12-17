import puppeteer from 'puppeteer-core'; import fs from 'node:fs';
const b = await puppeteer.launch({ executablePath: '/usr/bin/google-chrome', headless: 'new', args: ['--no-sandbox'] });
const p = await b.newPage(); p.on('pageerror', e => console.log('pageerror', e.message));
await p.evaluateOnNewDocument(() => { sessionStorage.setItem('pm-intro','1'); localStorage.setItem('pm-consent','{"analytics":false,"ts":1}'); localStorage.setItem('pm-exp-v3', JSON.stringify({theme:'signature',intensity:'essential'})); });
await p.goto('http://127.0.0.1:8090/en/?audiolab', { waitUntil: 'load' });
await p.waitForFunction(() => !!window.__pmAudioLab, { timeout: 10000 });
const job = async (spec) => p.evaluate(async (spec) => {
  const { Engine } = window.__pmAudioLab; const SR = 44100;
  const ctx = new OfflineAudioContext(2, Math.ceil(SR * spec.dur), SR); const e = new Engine(ctx);
  e.setMix({ enabled: true, master: 0.8, music: 0.7, ambient: 0.6, fx: 0.5, video: 1 }, 0);
  for (const step of spec.steps) {
    if (step.chapter) { e.scheduleAhead(step.at); e.setChapter(step.chapter, step.at, step.progress ?? 0.5); }
    if (step.motif !== undefined) e.motif(step.at, step.motif);
  }
  e.scheduleAhead(spec.dur);
  const buf = await ctx.startRendering();
  // 16-bit PCM WAV
  const L = buf.getChannelData(0), R = buf.getChannelData(1), n = L.length; const out = new DataView(new ArrayBuffer(44 + n * 4));
  const w = (o, s) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); out.setUint32(4, 36 + n * 4, true); w(8, 'WAVEfmt '); out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 2, true); out.setUint32(24, SR, true); out.setUint32(28, SR * 4, true); out.setUint16(32, 4, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, n * 4, true);
  let peak = 0, sum = 0; for (let i = 0; i < n; i++) { for (const [ch, d] of [[0, L], [1, R]]) { const v = Math.max(-1, Math.min(1, d[i])); peak = Math.max(peak, Math.abs(v)); sum += v * v; out.setInt16(44 + i * 4 + ch * 2, v * 32767, true); } }
  let s = ''; const u8 = new Uint8Array(out.buffer); for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000));
  return { b64: btoa(s), peak, rms: Math.sqrt(sum / (n * 2)) };
}, spec);
const scenes = ['hero','connection','events','campaigns','production','reality','gallery','ecosystem','inside','globe','people','impact'];
const jobs = {
  'pureminds-motif': { dur: 5, steps: [{ at: 0.2, motif: false }] },
  'pureminds-motif-resolved': { dur: 7.5, steps: [{ at: 0.2, motif: true }] },
  'pureminds-journey-12-chapters': { dur: 12 * 7 + 6, steps: [{ at: 0.1, motif: false }, ...scenes.map((k, i) => ({ chapter: k, at: 0.5 + i * 7 })), { at: 12 * 7 + 0.3, motif: true }] },
  ...Object.fromEntries(scenes.map((k, i) => [`chapter-${String(i + 1).padStart(2, '0')}-${k}`, { dur: 14, steps: [{ chapter: k, at: 0.05 }] }])),
};
for (const [name, spec] of Object.entries(jobs)) { const r = await job(spec); fs.writeFileSync(`v3/audio/${name}.wav`, Buffer.from(r.b64, 'base64')); console.log(name, 'peak', r.peak.toFixed(3), 'rms', r.rms.toFixed(4)); }
await b.close();
