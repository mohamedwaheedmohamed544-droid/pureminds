// Procedural particle formations. Each returns N xyz positions (Float32Array length N*3).
// All original geometry — no external models required.
import type { SceneKey } from "@/lib/store";

const TAU = Math.PI * 2;
function rng(seed: number) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

type Gen = (n: number, r: () => number) => Float32Array;

const put = (a: Float32Array, i: number, x: number, y: number, z: number) => { a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; };

/** 01 Enter: a converging vortex — scattered light that spirals into a ring around a bright core */
const hero: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = r();
    if (t < 0.55) { // spiral disk
      const k = r(); const rad = 0.6 + Math.pow(k, 0.7) * 7.5; const ang = k * 14 + r() * 0.5 + (i % 3) * (TAU / 3);
      put(a, i, Math.cos(ang) * rad, (r() - 0.5) * 0.35 * (1 + rad * 0.12), Math.sin(ang) * rad * 0.55 - 1);
    } else if (t < 0.8) { // halo ring
      const ang = r() * TAU; const rad = 3.2 + (r() - 0.5) * 0.12;
      put(a, i, Math.cos(ang) * rad, Math.sin(ang) * rad, (r() - 0.5) * 0.2 - 1);
    } else { // deep field
      put(a, i, (r() - 0.5) * 30, (r() - 0.5) * 18, -6 - r() * 14);
    }
  }
  return a;
};

/** World 01 — Events: stage truss, LED wall, light beams, audience field */
const events: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = r();
    if (t < 0.2) { // truss frame (rectangle of lines)
      const side = Math.floor(r() * 4); const u = r();
      const W = 9, H = 5;
      const p = side === 0 ? [-W / 2 + u * W, H / 2] : side === 1 ? [W / 2, H / 2 - u * H] : side === 2 ? [-W / 2, H / 2 - u * H] : [-W / 2 + u * W, H / 2 + 0.25];
      put(a, i, p[0] + (r() - 0.5) * 0.08, p[1] + 0.5 + (r() - 0.5) * 0.08, -3 + (r() - 0.5) * 0.25);
    } else if (t < 0.45) { // LED wall grid
      const gx = Math.floor(r() * 64), gy = Math.floor(r() * 26);
      put(a, i, -4.2 + gx * (8.4 / 63), 0.6 + gy * (3.6 / 25) - 1.2, -3.4);
    } else if (t < 0.7) { // light cones from truss
      const beam = Math.floor(r() * 6); const bx = -3.75 + beam * 1.5; const d = r();
      const spread = d * 1.3; const ang = r() * TAU; const tilt = (beam - 2.5) * 0.25;
      put(a, i, bx + Math.cos(ang) * spread * r() + tilt * d * 2, 3.0 - d * 5.2, -2.6 + Math.sin(ang) * spread * 0.4 + d * 2);
    } else { // audience / floor field
      const x = (r() - 0.5) * 16, z = r() * 9;
      put(a, i, x, -2.4 + (Math.sin(x * 2.2) * 0.04) + r() * 0.06, -1 + z);
    }
  }
  return a;
};

/** World 02 — Communications: connected sphere network with orbit rings */
const campaigns: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  const nodes = 90; const R = 3.2;
  const node = (k: number) => { // fibonacci sphere
    const y = 1 - (k / (nodes - 1)) * 2; const rad = Math.sqrt(1 - y * y); const th = k * 2.399963;
    return [Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R];
  };
  for (let i = 0; i < n; i++) {
    const t = r();
    if (t < 0.3) { const p = node(Math.floor(r() * nodes)); const j = 0.1; put(a, i, p[0] + (r() - 0.5) * j, p[1] + (r() - 0.5) * j, p[2] + (r() - 0.5) * j); }
    else if (t < 0.7) { // links between neighbouring nodes
      const k = Math.floor(r() * nodes); const p = node(k), q = node((k + 1 + Math.floor(r() * 8)) % nodes); const u = r();
      put(a, i, p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u);
    } else { // orbit rings
      const ring = Math.floor(r() * 3); const ang = r() * TAU; const rad = 4.3 + ring * 0.9; const tilt = [0.35, -0.6, 1.1][ring];
      const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad * 0.18;
      put(a, i, x, y * Math.cos(tilt) - 0, y * Math.sin(tilt) + Math.sin(ang) * rad * Math.cos(tilt) * 0.5);
    }
  }
  return a;
};

/** World 03 — Production: lens barrel / aperture rings and a film strip */
const production: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = r();
    if (t < 0.6) { // concentric lens rings receding in depth
      const ring = Math.floor(r() * 9); const ang = r() * TAU; const rad = 0.7 + ring * 0.42 + (r() - 0.5) * 0.03;
      put(a, i, Math.cos(ang) * rad, Math.sin(ang) * rad, -ring * 0.55);
    } else if (t < 0.75) { // aperture blades
      const b = Math.floor(r() * 8); const u = r(); const ang = b * (TAU / 8) + u * 0.9; const rad = 0.65 + u * 0.9;
      put(a, i, Math.cos(ang) * rad, Math.sin(ang) * rad, 0.05);
    } else { // film strip curving across
      const u = r() * 2 - 1; const x = u * 9; const edge = r() < 0.5 ? -1 : 1; const perf = r() < 0.35;
      const y = perf ? edge * 0.62 : (r() - 0.5) * 1.0; const zz = -2.5 - Math.cos(u * 1.4) * 2.2;
      put(a, i, x, y - 3.1 + Math.sin(u * 2) * 0.3, zz);
    }
  }
  return a;
};

/** Ecosystem: 7 clusters — PureMinds core + six companies */
export const ECO_NODES: [number, number, number][] = [[0, 0, 0], ...Array.from({ length: 6 }, (_, k) => {
  const ang = (k / 6) * TAU - Math.PI / 2; return [Math.cos(ang) * 4.2, Math.sin(ang) * 2.7, Math.sin(ang * 2) * 0.6] as [number, number, number];
})];
const ecosystem: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = r();
    if (t < 0.55) { const k = r() < 0.3 ? 0 : 1 + Math.floor(r() * 6); const c = ECO_NODES[k]; const s = k === 0 ? 0.95 : 0.55;
      const th = r() * TAU, ph = Math.acos(2 * r() - 1), rad = Math.cbrt(r()) * s;
      put(a, i, c[0] + rad * Math.sin(ph) * Math.cos(th), c[1] + rad * Math.cos(ph), c[2] + rad * Math.sin(ph) * Math.sin(th)); }
    else { const k = 1 + Math.floor(r() * 6); const c = ECO_NODES[k]; const nb = ECO_NODES[1 + (k % 6)]; const to = r() < 0.6 ? ECO_NODES[0] : nb; const u = r();
      put(a, i, c[0] + (to[0] - c[0]) * u + (r() - 0.5) * 0.04, c[1] + (to[1] - c[1]) * u + (r() - 0.5) * 0.04, c[2] + (to[2] - c[2]) * u); }
  }
  return a;
};

/** Inside: studio volume — floor grid, rigging grid, LED wall plane, camera frustum */
const inside: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = r(); const W = 10, D = 7.5; // 20m x 15m at 1:2
    if (t < 0.3) { const line = r() < 0.5; const u = r(); const k = Math.floor(r() * 11);
      put(a, i, line ? -W / 2 + u * W : -W / 2 + k * (W / 10), -2.6, line ? -D + k * (D / 10) : -D + u * D); }
    else if (t < 0.5) { const line = r() < 0.5; const u = r(); const k = Math.floor(r() * 9);
      put(a, i, line ? -W / 2 + u * W : -W / 2 + k * (W / 8), 3.2, line ? -D + k * (D / 8) : -D + u * D); }
    else if (t < 0.85) { put(a, i, -4.5 + r() * 9, -2.2 + r() * 4.8, -D + 0.05); }
    else { const u = r(); const c = Math.floor(r() * 4); const cx = c % 2 ? 0.5 : -0.5, cy = c > 1 ? 0.3 : -0.3;
      put(a, i, 2.5 + cx * u * 1.4, -0.6 + cy * u * 1.4, 2.0 - u * 2.2); }
  }
  return a;
};

/** Globe: lat/long dot sphere (markers are rendered separately) */
export const GLOBE_R = 3.1;
const globe: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = r();
    if (t < 0.55) { const y = 1 - (i / n) * 2; const rad = Math.sqrt(Math.max(0, 1 - y * y)); const th = i * 2.399963;
      put(a, i, Math.cos(th) * rad * GLOBE_R, y * GLOBE_R, Math.sin(th) * rad * GLOBE_R); }
    else if (t < 0.85) { const lat = (Math.floor(r() * 11) - 5) * (Math.PI / 12); const lng = r() * TAU; const rr = GLOBE_R * 1.002;
      put(a, i, Math.cos(lat) * Math.cos(lng) * rr, Math.sin(lat) * rr, Math.cos(lat) * Math.sin(lng) * rr); }
    else { const lng = Math.floor(r() * 12) * (TAU / 12); const lat = (r() - 0.5) * Math.PI; const rr = GLOBE_R * 1.002;
      put(a, i, Math.cos(lat) * Math.cos(lng) * rr, Math.sin(lat) * rr, Math.cos(lat) * Math.sin(lng) * rr); }
  }
  return a;
};

/** People: 275 points of light (one per team member) arranged as a gathered crowd */
const people: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  const P = 275; const centres: number[][] = [];
  for (let k = 0; k < P; k++) { const row = Math.floor(k / 25), col = k % 25; centres.push([-6 + col * 0.5 + (row % 2) * 0.25, -2.2 + row * 0.42, -row * 0.55]); }
  for (let i = 0; i < n; i++) {
    const c = centres[i % P]; const s = 0.09;
    put(a, i, c[0] + (r() - 0.5) * s, c[1] + (r() - 0.5) * s * 2.6, c[2] + (r() - 0.5) * s);
  }
  return a;
};

/** Impact: a horizon line that bursts upward — imagination becoming impact */
const impact: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const t = r();
    if (t < 0.45) { const x = (r() - 0.5) * 24; put(a, i, x, -0.4 + (r() - 0.5) * 0.06 * (1 + Math.abs(x) * 0.1), -3 + (r() - 0.5) * 0.4); }
    else { const ang = Math.PI * (0.05 + r() * 0.9); const rad = Math.pow(r(), 0.6) * 9; put(a, i, Math.cos(ang) * rad, -0.4 + Math.sin(ang) * rad * 0.8, -3.5 - r() * 3); }
  }
  return a;
};

const ambient: Gen = (n, r) => {
  const a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) put(a, i, (r() - 0.5) * 26, (r() - 0.5) * 16, -4 - r() * 12);
  return a;
};

export const GENERATORS: Record<SceneKey, Gen> = { hero, events, campaigns, production, ecosystem, inside, globe, people, impact, ambient };
export const makeShape = (k: SceneKey, n: number) => GENERATORS[k](n, rng(1234 + k.length * 97));

/** Per-scene palette: [primary, secondary] in linear-ish sRGB 0..1 — official brand colours */
const hex = (h: string) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255] as [number, number, number];
export const BRAND = { cyan: hex("#009ADE"), navy: hex("#001C38"), teal: hex("#1DB5AF"), amber: hex("#F6AA08"), orange: hex("#F75226"), white: hex("#FFFFFF") };
export const PALETTE: Record<SceneKey, [[number, number, number], [number, number, number]]> = {
  hero: [BRAND.cyan, BRAND.white], events: [BRAND.amber, BRAND.white], campaigns: [BRAND.cyan, BRAND.teal], production: [BRAND.teal, BRAND.white],
  ecosystem: [BRAND.cyan, BRAND.white], inside: [BRAND.teal, BRAND.cyan], globe: [BRAND.cyan, BRAND.white], people: [BRAND.white, BRAND.amber],
  impact: [BRAND.orange, BRAND.amber], ambient: [BRAND.cyan, BRAND.navy],
};
/** Camera position per scene [x,y,z] and look-at y */
export const CAMERA: Record<SceneKey, [number, number, number, number?]> = {
  hero: [0, 0.4, 10], events: [0, 0.6, 9.5], campaigns: [0, 0, 10.5], production: [0, 0.2, 8.5], ecosystem: [0, 0, 11],
  inside: [6.5, 2.2, 6.5], globe: [0, 0, 9.5], people: [0, 1.2, 9], impact: [0, 1.5, 10], ambient: [0, 0, 12],
};
