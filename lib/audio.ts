"use client";
// PureMinds sonic system — fully synthesised with the Web Audio API (original, no licensed material).
// Architecture: sources → buses (music · ambient · fx · video) → master → limiter → analyser → output
//               music + fx also feed a generated stereo convolution reverb.
// Chapter soundscapes crossfade with hysteresis; a five-note motif signs the opening and resolves at the finale.
import { store, type SceneKey } from "./store";
import type { AudioPrefs } from "./experience";

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
type Score = { chord: number[]; cutoff: number; warmth: number; air: number; texture: [number, number, number]; arp?: { bpm: number; pattern: number[]; notes: number[]; level: number }; pulse?: number; music: number };
// chord: MIDI notes · warmth 0 (glassy) → 1 (warm sines) · texture: [band Hz, Q, level] · pulse: low heartbeat level
export const SCORE: Record<SceneKey, Score> = {
  genesis:    { chord: [38, 50, 57], cutoff: 420, warmth: 0.8, air: 0.25, texture: [3200, 0.7, 0.10], music: 0.6 },
  hero:       { chord: [50, 57, 64, 66, 73], cutoff: 950, warmth: 0.5, air: 0.18, texture: [2400, 0.6, 0.06], music: 0.9 },
  connection: { chord: [47, 54, 57, 61, 62], cutoff: 1100, warmth: 0.45, air: 0.12, texture: [1800, 0.8, 0.05], arp: { bpm: 84, pattern: [1, 0, 1, 0, 1, 1, 0, 1], notes: [69, 73, 74, 78], level: 0.16 }, music: 0.8 },
  events:     { chord: [43, 50, 57, 59, 64], cutoff: 1200, warmth: 0.35, air: 0.1, texture: [900, 1.2, 0.05], arp: { bpm: 96, pattern: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 0], notes: [62, 67, 69, 71, 74], level: 0.18 }, pulse: 0.22, music: 0.8 },
  campaigns:  { chord: [40, 47, 54, 55, 62], cutoff: 1350, warmth: 0.3, air: 0.12, texture: [3800, 1.5, 0.04], arp: { bpm: 100, pattern: [1, 0, 0, 1, 0, 0, 1, 0], notes: [64, 66, 71, 74, 78], level: 0.17 }, music: 0.8 },
  production: { chord: [45, 52, 59, 64], cutoff: 700, warmth: 0.55, air: 0.2, texture: [2000, 2.2, 0.08], pulse: 0.12, music: 0.85 },
  reality:    { chord: [42, 49, 57, 64, 69], cutoff: 1500, warmth: 0.4, air: 0.15, texture: [2600, 0.9, 0.06], music: 0.9 },
  gallery:    { chord: [50, 57, 66], cutoff: 800, warmth: 0.7, air: 0.1, texture: [2200, 0.6, 0.03], music: 0.5 },
  ecosystem:  { chord: [38, 45, 50, 54, 57, 62], cutoff: 1000, warmth: 0.6, air: 0.12, texture: [1500, 0.7, 0.04], arp: { bpm: 72, pattern: [1, 0, 0, 0, 1, 0, 0, 0], notes: [74, 78, 81], level: 0.12 }, music: 0.85 },
  inside:     { chord: [49, 56, 59, 64], cutoff: 650, warmth: 0.5, air: 0.08, texture: [120, 3, 0.07], pulse: 0.1, music: 0.7 },
  globe:      { chord: [43, 50, 54, 59], cutoff: 1250, warmth: 0.5, air: 0.22, texture: [5200, 0.5, 0.05], music: 0.8 },
  people:     { chord: [50, 54, 57, 64], cutoff: 1300, warmth: 0.9, air: 0.08, texture: [1200, 0.5, 0.03], music: 0.85 },
  impact:     { chord: [38, 45, 54, 57, 62, 66], cutoff: 1700, warmth: 0.55, air: 0.14, texture: [2800, 0.6, 0.05], music: 1 },
  ambient:    { chord: [50, 57, 64], cutoff: 800, warmth: 0.6, air: 0.12, texture: [2400, 0.6, 0.04], music: 0.6 },
};
export const MOTIF = [74, 81, 76, 78, 86]; // D5 A5 E5 F#5 D6 — rhythm: short · short · short · long · ring
const MOTIF_RHYTHM = [0, 0.18, 0.36, 0.54, 0.95];

export class Engine {
  ctx: BaseAudioContext; master: GainNode; buses: Record<"music" | "ambient" | "fx" | "video", GainNode>; duck: GainNode;
  reverb: ConvolverNode; revSend: GainNode; analyser?: AnalyserNode; limiter: DynamicsCompressorNode;
  private pad: { gain: GainNode; stops: (AudioScheduledSourceNode)[]; filter: BiquadFilterNode } | null = null;
  private tex: { gain: GainNode; band: BiquadFilterNode; air: GainNode } ;
  private pulseGain: GainNode; private noise: AudioBuffer;
  chapter: SceneKey | null = null; private nextStep = 0; private step = 0;

  constructor(ctx: BaseAudioContext) {
    this.ctx = ctx;
    this.limiter = ctx.createDynamicsCompressor(); this.limiter.threshold.value = -10; this.limiter.knee.value = 6; this.limiter.ratio.value = 12; this.limiter.attack.value = 0.003; this.limiter.release.value = 0.25;
    this.master = ctx.createGain(); this.master.gain.value = 0;
    this.master.connect(this.limiter);
    if ("createAnalyser" in ctx && ctx instanceof AudioContext) { this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 512; this.limiter.connect(this.analyser); this.analyser.connect(ctx.destination); }
    else this.limiter.connect(ctx.destination);
    const bus = () => { const g = ctx.createGain(); g.connect(this.master); return g; };
    this.duck = ctx.createGain(); this.duck.connect(this.master);
    this.buses = { music: ctx.createGain(), ambient: ctx.createGain(), fx: bus(), video: bus() };
    this.buses.music.connect(this.duck); this.buses.ambient.connect(this.duck);
    // Generated stereo impulse response (≈3.4 s hall) — headroom-safe
    this.reverb = ctx.createConvolver(); const len = Math.floor(ctx.sampleRate * 3.4); const ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); let seed = 12345 + c * 999; for (let i = 0; i < len; i++) { seed = (seed * 1664525 + 1013904223) >>> 0; d[i] = ((seed / 4294967296) * 2 - 1) * Math.pow(1 - i / len, 2.6) * (i < ctx.sampleRate * 0.012 ? i / (ctx.sampleRate * 0.012) : 1); } }
    this.reverb.buffer = ir; this.revSend = ctx.createGain(); this.revSend.gain.value = 0.32; this.revSend.connect(this.reverb);
    const ret = ctx.createGain(); ret.gain.value = 0.55; this.reverb.connect(ret); ret.connect(this.master);
    this.buses.music.connect(this.revSend); this.buses.fx.connect(this.revSend);
    // Noise source for textures
    this.noise = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const d = this.noise.getChannelData(c); let b = 0; for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; b = 0.98 * b + 0.02 * w; d[i] = w * 0.5 + b * 2; } }
    // Ambient texture: band-passed noise with slow stereo drift + high "air"
    const src = ctx.createBufferSource(); src.buffer = this.noise; src.loop = true;
    const band = ctx.createBiquadFilter(); band.type = "bandpass"; band.frequency.value = 2400; band.Q.value = 0.6;
    const g = ctx.createGain(); g.gain.value = 0.0;
    const pan = ctx.createStereoPanner(); const lfo = ctx.createOscillator(); lfo.frequency.value = 0.05; const lg = ctx.createGain(); lg.gain.value = 0.6; lfo.connect(lg); lg.connect(pan.pan); lfo.start();
    src.connect(band); band.connect(g); g.connect(pan); pan.connect(this.buses.ambient);
    const airSrc = ctx.createBufferSource(); airSrc.buffer = this.noise; airSrc.loop = true; airSrc.playbackRate.value = 1.3;
    const hp = ctx.createBiquadFilter(); hp.type = "highpass"; hp.frequency.value = 7000; const air = ctx.createGain(); air.gain.value = 0;
    airSrc.connect(hp); hp.connect(air); air.connect(this.buses.ambient); src.start(); airSrc.start();
    this.tex = { gain: g, band, air };
    // Low heartbeat (events / production / inside)
    this.pulseGain = ctx.createGain(); this.pulseGain.gain.value = 0; this.pulseGain.connect(this.buses.music);
  }

  setMix(p: AudioPrefs, at = this.ctx.currentTime) {
    const r = (g: AudioParam, v: number) => g.setTargetAtTime(v, at, 0.25);
    r(this.master.gain, p.enabled ? p.master * 0.9 : 0); r(this.buses.music.gain, p.music); r(this.buses.ambient.gain, p.ambient * 1.4); r(this.buses.fx.gain, p.fx); r(this.buses.video.gain, p.video);
  }
  duckFor(on: boolean) { this.duck.gain.setTargetAtTime(on ? 0.22 : 1, this.ctx.currentTime, 0.35); }

  /** Crossfade to a chapter soundscape. */
  setChapter(k: SceneKey, at = this.ctx.currentTime, progress = 0) {
    const ctx = this.ctx; const s = SCORE[k]; const xf = 2.6;
    if (this.chapter !== k) {
      this.chapter = k;
      if (this.pad) { const old = this.pad; old.gain.gain.cancelScheduledValues(at); old.gain.gain.setValueAtTime(old.gain.gain.value, at); old.gain.gain.linearRampToValueAtTime(0, at + xf); old.stops.forEach((o) => o.stop(at + xf + 0.1)); }
      const gain = ctx.createGain(); gain.gain.value = 0; gain.gain.setValueAtTime(0, at); gain.gain.linearRampToValueAtTime(0.11 * s.music, at + xf);
      const filter = ctx.createBiquadFilter(); filter.type = "lowpass"; filter.frequency.value = s.cutoff; filter.Q.value = 0.5;
      filter.connect(gain); gain.connect(this.buses.music);
      const stops: AudioScheduledSourceNode[] = [];
      s.chord.forEach((m, i) => {
        const f = mtof(m); const pan = ctx.createStereoPanner(); pan.pan.value = ((i / Math.max(1, s.chord.length - 1)) * 2 - 1) * 0.55; pan.connect(filter);
        const v = ctx.createGain(); v.gain.value = (1 / (1 + i * 0.35)); v.connect(pan);
        [-5, 5].forEach((det, j) => { const o = ctx.createOscillator(); o.type = j === 0 ? "sine" : s.warmth > 0.6 ? "sine" : "triangle"; o.frequency.value = f; o.detune.value = det + i; const og = ctx.createGain(); og.gain.value = j === 0 ? s.warmth : 1 - s.warmth * 0.6; o.connect(og); og.connect(v); o.start(at); stops.push(o); });
        const lfo = ctx.createOscillator(); lfo.frequency.value = 0.04 + i * 0.023; const lg = ctx.createGain(); lg.gain.value = 0.18; lfo.connect(lg); lg.connect(v.gain); lfo.start(at); stops.push(lfo);
      });
      this.pad = { gain, stops, filter };
      const t = this.tex; t.band.frequency.setTargetAtTime(s.texture[0], at, 1.2); t.band.Q.setTargetAtTime(s.texture[1], at, 1.2); t.gain.gain.setTargetAtTime(s.texture[2], at, 1.2); t.air.gain.setTargetAtTime(s.air * 0.05, at, 1.5);
      this.pulseGain.gain.setTargetAtTime(s.pulse ?? 0, at, 0.8);
      this.step = 0; this.nextStep = Math.max(this.nextStep, at + 0.3);
    }
    this.pad?.filter.frequency.setTargetAtTime(s.cutoff * (0.8 + progress * 0.7), at, 0.6);
  }

  /** Schedule rhythmic layers up to `until` (realtime: called every ~60 ms; offline: once). */
  scheduleAhead(until: number) {
    const k = this.chapter; if (!k) return; const s = SCORE[k];
    const bpm = s.arp?.bpm ?? 80; const stepDur = 60 / bpm / (s.arp && s.arp.pattern.length > 8 ? 4 : 2);
    while (this.nextStep < until) {
      const t = this.nextStep;
      if (s.arp && s.arp.pattern[this.step % s.arp.pattern.length]) this.pluck(s.arp.notes[(this.step * 3 + (this.step >> 2)) % s.arp.notes.length], t, s.arp.level, ((this.step % 4) / 1.5 - 1) * 0.5);
      if (s.pulse && this.step % (s.arp && s.arp.pattern.length > 8 ? 4 : 2) === 0) this.thump(t);
      this.step++; this.nextStep += stepDur;
    }
  }
  private pluck(m: number, t: number, level: number, pan: number) {
    const ctx = this.ctx; const o = ctx.createOscillator(); o.type = "triangle"; o.frequency.value = mtof(m);
    const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.setValueAtTime(3200, t); f.frequency.exponentialRampToValueAtTime(500, t + 0.25);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(level, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    const p = ctx.createStereoPanner(); p.pan.value = pan; o.connect(f); f.connect(g); g.connect(p); p.connect(this.buses.music); o.start(t); o.stop(t + 0.6);
  }
  private thump(t: number) {
    const ctx = this.ctx; const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.18);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    o.connect(g); g.connect(this.pulseGain); o.start(t); o.stop(t + 0.4);
  }
  /** FM bell — the PureMinds motif. `resolved` adds the low root and a longer tail. */
  motif(t = this.ctx.currentTime + 0.05, resolved = false) {
    const ctx = this.ctx;
    MOTIF.forEach((m, i) => {
      const at = t + MOTIF_RHYTHM[i] * (resolved ? 1.25 : 1); const f = mtof(m); const dur = i === MOTIF.length - 1 ? 3.2 : 1.1;
      const car = ctx.createOscillator(); car.frequency.value = f; const mod = ctx.createOscillator(); mod.frequency.value = f * 3.5; const mg = ctx.createGain();
      mg.gain.setValueAtTime(f * 1.8, at); mg.gain.exponentialRampToValueAtTime(f * 0.05, at + dur * 0.6); mod.connect(mg); mg.connect(car.frequency);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.16, at + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
      const p = ctx.createStereoPanner(); p.pan.value = (i - 2) * 0.22; car.connect(g); g.connect(p); p.connect(this.buses.fx);
      car.start(at); mod.start(at); car.stop(at + dur + 0.05); mod.stop(at + dur + 0.05);
    });
    if (resolved) { const o = ctx.createOscillator(); o.frequency.value = mtof(38); const g = ctx.createGain(); const at = t + 1.1; g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(0.2, at + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, at + 5); o.connect(g); g.connect(this.buses.music); o.start(at); o.stop(at + 5.1); }
  }
  /** Subtle interaction feedback, panned to where it happened (-1..1). */
  tick(pan = 0, kind: "tick" | "shimmer" = "tick") {
    const ctx = this.ctx; const t = ctx.currentTime + 0.01;
    if (kind === "shimmer") { // theme transition: filtered noise sweep
      const s = ctx.createBufferSource(); s.buffer = this.noise; const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 4; f.frequency.setValueAtTime(600, t); f.frequency.exponentialRampToValueAtTime(6000, t + 0.9);
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      s.connect(f); f.connect(g); g.connect(this.buses.fx); s.start(t); s.stop(t + 1.2); return;
    }
    const o = ctx.createOscillator(); o.type = "sine"; o.frequency.setValueAtTime(1760, t); o.frequency.exponentialRampToValueAtTime(1320, t + 0.08);
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.06, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.18);
    const p = ctx.createStereoPanner(); p.pan.value = Math.max(-1, Math.min(1, pan)); o.connect(g); g.connect(p); p.connect(this.buses.fx); o.start(t); o.stop(t + 0.2);
  }
}

/* ------------------------------------------------------------------ realtime controller */
let ctx: AudioContext | null = null; let engine: Engine | null = null; let prefs: AudioPrefs | null = null;
let timer = 0; let raf = 0; let pending: { k: SceneKey; since: number } | null = null; let unsub: (() => void) | null = null; let lastTick = 0;

function loop() {
  if (!engine || !ctx) return;
  const s = store.get(); const now = performance.now();
  // Hysteresis: only change soundscape when a chapter has been stable for 650 ms
  if (s.scene !== engine.chapter) { if (!pending || pending.k !== s.scene) pending = { k: s.scene, since: now }; else if (now - pending.since > 650) { engine.setChapter(s.scene, ctx.currentTime, s.sceneProgress); if (s.scene === "impact") engine.motif(ctx.currentTime + 1.2, true); pending = null; } }
  else { pending = null; engine.setChapter(s.scene, ctx.currentTime, s.sceneProgress); }
  engine.scheduleAhead(ctx.currentTime + 0.25);
}
function meter() {
  if (!engine?.analyser) return; const a = engine.analyser; const buf = new Uint8Array(a.fftSize); a.getByteTimeDomainData(buf);
  let sum = 0; for (let i = 0; i < buf.length; i++) { const v = (buf[i] - 128) / 128; sum += v * v; }
  const rms = Math.sqrt(sum / buf.length); const prev = store.get().audioLevel; store.quiet({ audioLevel: prev + (Math.min(1, rms * 6) - prev) * 0.15 });
  raf = requestAnimationFrame(meter);
}

export async function enableAudio(p: AudioPrefs, opts: { motif?: boolean } = {}) {
  prefs = p;
  if (!ctx) { ctx = new (window.AudioContext || (window as any).webkitAudioContext)(); engine = new Engine(ctx); bindVideoDucking(); }
  await ctx.resume();
  engine!.setMix({ ...p, enabled: true });
  engine!.setChapter(store.get().scene, ctx.currentTime, store.get().sceneProgress);
  if (opts.motif) engine!.motif(ctx.currentTime + 0.4);
  clearInterval(timer); timer = window.setInterval(loop, 60);
  cancelAnimationFrame(raf); raf = requestAnimationFrame(meter);
  unsub ??= store.subscribe(() => {});
  store.set({ sound: true });
}
export function disableAudio() {
  if (engine && ctx) { engine.setMix({ ...(prefs as AudioPrefs), enabled: false }); const c = ctx; setTimeout(() => { if (!store.get().sound) c.suspend(); }, 900); }
  clearInterval(timer); cancelAnimationFrame(raf); store.quiet({ audioLevel: 0 }); store.set({ sound: false });
}
export function updateMix(p: AudioPrefs) { prefs = p; if (engine && store.get().sound) engine.setMix({ ...p, enabled: true }); }
export function playMotif(resolved = false) { if (engine && ctx && store.get().sound) engine.motif(ctx.currentTime + 0.05, resolved); }
export function uiSound(kind: "tick" | "shimmer" = "tick", x?: number) {
  if (!engine || !store.get().sound) return; const now = performance.now(); if (now - lastTick < 120) return; lastTick = now;
  engine.tick(x !== undefined ? (x / innerWidth) * 2 - 1 : 0, kind);
}
/** Any <video data-pm-video> ducks music + ambience while playing; its own audio runs through the video bus volume. */
function bindVideoDucking() {
  const on = (e: Event) => { const v = e.target as HTMLMediaElement; if (!(v instanceof HTMLMediaElement) || !v.matches("[data-pm-video]")) return; engine?.duckFor(!v.paused && !v.muted); if (prefs) v.volume = prefs.video * prefs.master; };
  ["play", "pause", "ended", "volumechange"].forEach((t) => document.addEventListener(t, on, true));
}

// Opt-in lab hook (only with ?audiolab in the URL): lets QA render the procedural score offline to WAV.
if (typeof window !== "undefined" && /[?&]audiolab\b/.test(location.search)) (window as any).__pmAudioLab = { Engine, SCORE, MOTIF };
