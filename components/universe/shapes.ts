// Procedural formations for the PureMinds Universe. All original geometry — no external models.
// Two families per chapter:
//   • particles  (energy layer)        → Float32Array N*3 positions
//   • blades     (Creative Nucleus)    → Float32Array N*4 (xyz + length) and N*3 directions
import type { SceneKey } from "@/lib/store";

const TAU = Math.PI * 2;
export function rng(seed: number) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const put = (a: Float32Array, i: number, x: number, y: number, z: number) => { a[i * 3] = x; a[i * 3 + 1] = y; a[i * 3 + 2] = z; };
type R = () => number;

/* ------------------------------------------------------------------ shared anchors */
export const ECO_NODES: [number, number, number][] = [[0, 0, 0], ...Array.from({ length: 6 }, (_, k) => {
  const a = (k / 6) * TAU - Math.PI / 2; return [Math.cos(a) * 4.2, Math.sin(a) * 2.7, Math.sin(a * 2) * 0.6] as [number, number, number];
})];
export const GLOBE_R = 3.1;
export const CORRIDOR = { spacing: 5.5, width: 7.2, height: 4.4 }; // media corridor frames

/* ================================================================== PARTICLES */
type PGen = (n: number, r: R) => Float32Array;
const P: Record<SceneKey, PGen> = {
  genesis: (n, r) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const th = r() * TAU, ph = Math.acos(2 * r() - 1), rad = Math.pow(r(), 3) * 0.25; put(a, i, rad * Math.sin(ph) * Math.cos(th), rad * Math.cos(ph), rad * Math.sin(ph) * Math.sin(th)); } return a; },
  hero: (n, r) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = r();
      if (t < 0.5) { const k = r(); const rad = 1.2 + Math.pow(k, 0.7) * 8; const ang = k * 13 + r() * 0.6 + (i % 3) * (TAU / 3); put(a, i, Math.cos(ang) * rad, (r() - 0.5) * 0.4 * (1 + rad * 0.12), Math.sin(ang) * rad * 0.55 - 1.5); }
      else if (t < 0.72) { const ang = r() * TAU, rad = 3.4 + (r() - 0.5) * 0.15; put(a, i, Math.cos(ang) * rad, Math.sin(ang) * rad, (r() - 0.5) * 0.3 - 1); }
      else put(a, i, (r() - 0.5) * 34, (r() - 0.5) * 20, -6 - r() * 16);
    }
    return a;
  },
  connection: (n, r) => { // nodes of the integration chain on a ring, linked through the core
    const a = new Float32Array(n * 3); const nodes = Array.from({ length: 6 }, (_, k) => { const ang = (k / 6) * TAU + 0.3; return [Math.cos(ang) * 4.6, Math.sin(ang) * 2.6, Math.sin(ang * 3) * 0.8]; });
    for (let i = 0; i < n; i++) {
      const t = r();
      if (t < 0.35) { const c = nodes[Math.floor(r() * 6)]; const th = r() * TAU, ph = Math.acos(2 * r() - 1), rad = Math.cbrt(r()) * 0.45; put(a, i, c[0] + rad * Math.sin(ph) * Math.cos(th), c[1] + rad * Math.cos(ph), c[2] + rad * Math.sin(ph) * Math.sin(th)); }
      else if (t < 0.75) { const k = Math.floor(r() * 6); const p = nodes[k], q = r() < 0.5 ? nodes[(k + 1) % 6] : [0, 0, 0]; const u = r(); put(a, i, p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u); }
      else put(a, i, (r() - 0.5) * 30, (r() - 0.5) * 18, -5 - r() * 14);
    }
    return a;
  },
  events: (n, r) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = r();
      if (t < 0.3) { const gx = Math.floor(r() * 64), gy = Math.floor(r() * 26); put(a, i, -4.2 + gx * (8.4 / 63), 0.6 + gy * (3.6 / 25) - 1.2, -3.4); }
      else if (t < 0.6) { const beam = Math.floor(r() * 6); const bx = -3.75 + beam * 1.5, d = r(), spread = d * 1.3, ang = r() * TAU, tilt = (beam - 2.5) * 0.25; put(a, i, bx + Math.cos(ang) * spread * r() + tilt * d * 2, 3 - d * 5.2, -2.6 + Math.sin(ang) * spread * 0.4 + d * 2); }
      else { const x = (r() - 0.5) * 16, z = r() * 9; put(a, i, x, -2.4 + r() * 0.06, -1 + z); }
    }
    return a;
  },
  campaigns: (n, r) => {
    const a = new Float32Array(n * 3); const nodes = 90, R = 3.2;
    const node = (k: number) => { const y = 1 - (k / (nodes - 1)) * 2, rad = Math.sqrt(1 - y * y), th = k * 2.399963; return [Math.cos(th) * rad * R, y * R, Math.sin(th) * rad * R]; };
    for (let i = 0; i < n; i++) {
      const t = r();
      if (t < 0.3) { const p = node(Math.floor(r() * nodes)); put(a, i, p[0] + (r() - 0.5) * 0.1, p[1] + (r() - 0.5) * 0.1, p[2] + (r() - 0.5) * 0.1); }
      else if (t < 0.75) { const k = Math.floor(r() * nodes); const p = node(k), q = node((k + 1 + Math.floor(r() * 8)) % nodes); const u = r(); put(a, i, p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, p[2] + (q[2] - p[2]) * u); }
      else { const ring = Math.floor(r() * 3), ang = r() * TAU, rad = 4.3 + ring * 0.9, tilt = [0.35, -0.6, 1.1][ring]; const x = Math.cos(ang) * rad, y = Math.sin(ang) * rad * 0.18; put(a, i, x, y * Math.cos(tilt), y * Math.sin(tilt) + Math.sin(ang) * rad * Math.cos(tilt) * 0.5); }
    }
    return a;
  },
  production: (n, r) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = r();
      if (t < 0.55) { const ring = Math.floor(r() * 9), ang = r() * TAU, rad = 0.9 + ring * 0.42; put(a, i, Math.cos(ang) * rad, Math.sin(ang) * rad, -ring * 0.55); }
      else if (t < 0.75) { const u = r() * 2 - 1, edge = r() < 0.5 ? -1 : 1, perf = r() < 0.35; put(a, i, u * 9, (perf ? edge * 0.62 : (r() - 0.5)) - 3.1 + Math.sin(u * 2) * 0.3, -2.5 - Math.cos(u * 1.4) * 2.2); }
      else put(a, i, (r() - 0.5) * 30, (r() - 0.5) * 18, -6 - r() * 14);
    }
    return a;
  },
  reality: (n, r) => { // dust drifting through the media corridor
    const a = new Float32Array(n * 3); const L = CORRIDOR.spacing * 14;
    for (let i = 0; i < n; i++) { const z = -r() * L + 4; const wall = r(); if (wall < 0.6) { const side = r() < 0.5 ? -1 : 1; put(a, i, side * (CORRIDOR.width / 2 + 0.6 + r() * 2), (r() - 0.5) * 6, z); } else put(a, i, (r() - 0.5) * 6, -CORRIDOR.height / 2 - 0.4 - r() * 0.2, z); }
    return a;
  },
  gallery: (n, r) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const line = r() < 0.5; const u = (r() - 0.5) * 30, k = Math.floor(r() * 18); put(a, i, line ? u : -15 + k * (30 / 17), -2.6, line ? -2 - k * 1.2 : -2 - r() * 20); } return a; },
  ecosystem: (n, r) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      if (r() < 0.55) { const k = r() < 0.3 ? 0 : 1 + Math.floor(r() * 6); const c = ECO_NODES[k], s = k === 0 ? 0.95 : 0.55; const th = r() * TAU, ph = Math.acos(2 * r() - 1), rad = Math.cbrt(r()) * s; put(a, i, c[0] + rad * Math.sin(ph) * Math.cos(th), c[1] + rad * Math.cos(ph), c[2] + rad * Math.sin(ph) * Math.sin(th)); }
      else { const k = 1 + Math.floor(r() * 6); const c = ECO_NODES[k], to = r() < 0.6 ? ECO_NODES[0] : ECO_NODES[1 + (k % 6)]; const u = r(); put(a, i, c[0] + (to[0] - c[0]) * u, c[1] + (to[1] - c[1]) * u, c[2] + (to[2] - c[2]) * u); }
    }
    return a;
  },
  inside: (n, r) => {
    const a = new Float32Array(n * 3); const W = 10, D = 7.5;
    for (let i = 0; i < n; i++) {
      const t = r();
      if (t < 0.3) { const line = r() < 0.5, u = r(), k = Math.floor(r() * 11); put(a, i, line ? -W / 2 + u * W : -W / 2 + k * (W / 10), -2.6, line ? -D + k * (D / 10) : -D + u * D); }
      else if (t < 0.5) { const line = r() < 0.5, u = r(), k = Math.floor(r() * 9); put(a, i, line ? -W / 2 + u * W : -W / 2 + k * (W / 8), 3.2, line ? -D + k * (D / 8) : -D + u * D); }
      else if (t < 0.85) put(a, i, -4.5 + r() * 9, -2.2 + r() * 4.8, -D + 0.05);
      else { const u = r(), c = Math.floor(r() * 4); put(a, i, 2.5 + (c % 2 ? 0.5 : -0.5) * u * 1.4, -0.6 + (c > 1 ? 0.3 : -0.3) * u * 1.4, 2 - u * 2.2); }
    }
    return a;
  },
  globe: (n, r) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      const t = r();
      if (t < 0.55) { const y = 1 - (i / n) * 2, rad = Math.sqrt(Math.max(0, 1 - y * y)), th = i * 2.399963; put(a, i, Math.cos(th) * rad * GLOBE_R, y * GLOBE_R, Math.sin(th) * rad * GLOBE_R); }
      else { const lat = t < 0.85 ? (Math.floor(r() * 11) - 5) * (Math.PI / 12) : (r() - 0.5) * Math.PI; const lng = t < 0.85 ? r() * TAU : Math.floor(r() * 12) * (TAU / 12); const rr = GLOBE_R * 1.002; put(a, i, Math.cos(lat) * Math.cos(lng) * rr, Math.sin(lat) * rr, Math.cos(lat) * Math.sin(lng) * rr); }
    }
    return a;
  },
  people: (n, r) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { const k = i % 275, row = Math.floor(k / 25), col = k % 25; put(a, i, -6 + col * 0.5 + (row % 2) * 0.25 + (r() - 0.5) * 0.09, -2.2 + row * 0.42 + (r() - 0.5) * 0.23, -row * 0.55 + (r() - 0.5) * 0.09); } return a; },
  impact: (n, r) => {
    const a = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { if (r() < 0.45) { const x = (r() - 0.5) * 26; put(a, i, x, -0.6 + (r() - 0.5) * 0.06 * (1 + Math.abs(x) * 0.1), -3 + (r() - 0.5) * 0.4); } else { const ang = Math.PI * (0.05 + r() * 0.9), rad = Math.pow(r(), 0.6) * 10; put(a, i, Math.cos(ang) * rad, -0.6 + Math.sin(ang) * rad * 0.85, -3.5 - r() * 3); } }
    return a;
  },
  ambient: (n, r) => { const a = new Float32Array(n * 3); for (let i = 0; i < n; i++) put(a, i, (r() - 0.5) * 26, (r() - 0.5) * 16, -4 - r() * 12); return a; },
};
export const makeParticles = (k: SceneKey, n: number) => P[k](n, rng(1234 + k.length * 97 + k.charCodeAt(0)));

/* ================================================================== CREATIVE NUCLEUS BLADES */
export type Blades = { pos: Float32Array; dir: Float32Array }; // pos: xyz+len, dir: xyz
type BGen = (n: number, r: R, put4: (i: number, x: number, y: number, z: number, len: number, dx: number, dy: number, dz: number) => void) => void;

const torusKnot = (t: number, p: number, q: number, R: number, rr: number) => {
  const c = Math.cos(q * t); return [(R + rr * c) * Math.cos(p * t), (R + rr * c) * Math.sin(p * t), rr * Math.sin(q * t)];
};
const along = (put4: any, i: number, a: number[], b: number[], u: number, len: number) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]; put4(i, a[0] + dx * u, a[1] + dy * u, a[2] + dz * u, len, dx, dy, dz);
};

const B: Record<SceneKey, BGen> = {
  genesis: (n, r, p) => { for (let i = 0; i < n; i++) { const th = r() * TAU, ph = Math.acos(2 * r() - 1); p(i, 0, 0, 0, 0.001, Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)); } },
  // Signature form: a "mind lattice" — two interlaced torus knots crowning the core, derived from the logo's dot.
  hero: (n, r, p) => {
    for (let i = 0; i < n; i++) {
      const k = i % 2; const t = (i / n) * TAU + r() * 0.002; const [P_, Q] = k ? [2, 5] : [3, 7]; const R0 = k ? 2.25 : 2.7, rr = k ? 0.55 : 0.35;
      const a = torusKnot(t, P_, Q, R0, rr), b = torusKnot(t + 0.01, P_, Q, R0, rr);
      const tilt = k ? 0.5 : -0.35; const rot = (v: number[]) => [v[0], v[1] * Math.cos(tilt) - v[2] * Math.sin(tilt), v[1] * Math.sin(tilt) + v[2] * Math.cos(tilt)];
      const A = rot(a), Bv = rot(b); p(i, A[0], A[1], A[2], 0.18 + r() * 0.22, Bv[0] - A[0], Bv[1] - A[1], Bv[2] - A[2]);
    }
  },
  connection: (n, r, p) => { // icosahedral shell + spokes to the six chain nodes
    const t = (1 + Math.sqrt(5)) / 2; const V = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]].map((v) => v.map((c) => c * 1.25));
    const E: [number, number][] = []; for (let a = 0; a < 12; a++) for (let b = a + 1; b < 12; b++) { const d = Math.hypot(V[a][0] - V[b][0], V[a][1] - V[b][1], V[a][2] - V[b][2]); if (d < 2.7) E.push([a, b]); }
    const nodes = Array.from({ length: 6 }, (_, k) => { const ang = (k / 6) * TAU + 0.3; return [Math.cos(ang) * 4.6, Math.sin(ang) * 2.6, Math.sin(ang * 3) * 0.8]; });
    for (let i = 0; i < n; i++) {
      if (r() < 0.6) { const e = E[i % E.length]; along(p, i, V[e[0]], V[e[1]], r(), 0.22); }
      else { const nd = nodes[i % 6]; along(p, i, [0, 0, 0], nd, 0.35 + r() * 0.62, 0.3); }
    }
  },
  events: (n, r, p) => { // stage arches receding in depth + vertical truss
    for (let i = 0; i < n; i++) {
      const k = i % 5; const z = -1 - k * 1.6; const R0 = 4.2 - k * 0.15;
      if (r() < 0.75) { const a = Math.PI * r(); p(i, Math.cos(a) * R0, Math.sin(a) * R0 * 0.85 - 1.6, z, 0.28, -Math.sin(a), Math.cos(a) * 0.85, 0); }
      else { const side = r() < 0.5 ? -1 : 1; p(i, side * R0, -2.6 + r() * 1.2, z, 0.3, 0, 1, 0); }
    }
  },
  campaigns: (n, r, p) => { // curved wall of media tiles (horizontal blades) + radial spokes
    for (let i = 0; i < n; i++) {
      if (r() < 0.7) { const col = Math.floor(r() * 28), row = Math.floor(r() * 14); const ang = -0.9 + col * (1.8 / 27); const R0 = 6; p(i, Math.sin(ang) * R0, -1.8 + row * 0.28, -R0 * Math.cos(ang) + 3, 0.18, Math.cos(ang), 0, Math.sin(ang)); }
      else { const th = r() * TAU, ph = Math.acos(2 * r() - 1); const d = [Math.sin(ph) * Math.cos(th), Math.cos(ph), Math.sin(ph) * Math.sin(th)]; const u = 0.8 + r() * 2.6; p(i, d[0] * u, d[1] * u, d[2] * u, 0.25, d[0], d[1], d[2]); }
    }
  },
  production: (n, r, p) => { // iris / aperture leaves in a lens barrel
    for (let i = 0; i < n; i++) { const ring = i % 7; const a = r() * TAU; const R0 = 0.9 + ring * 0.42; const off = ring * 0.25; p(i, Math.cos(a) * R0, Math.sin(a) * R0, -ring * 0.55, 0.22 + ring * 0.02, -Math.sin(a + off), Math.cos(a + off), 0.12); }
  },
  reality: (n, r, p) => { // portal frames of the media corridor
    const { spacing, width: W, height: H } = CORRIDOR;
    for (let i = 0; i < n; i++) {
      const k = i % 14, z = 2 - k * spacing, side = Math.floor(r() * 4), u = r();
      const pts = [[-W / 2 + u * W, H / 2, z, 1, 0, 0], [-W / 2 + u * W, -H / 2, z, 1, 0, 0], [-W / 2, -H / 2 + u * H, z, 0, 1, 0], [W / 2, -H / 2 + u * H, z, 0, 1, 0]][side];
      p(i, pts[0], pts[1], pts[2], 0.32, pts[3], pts[4], pts[5]);
    }
  },
  gallery: (n, r, p) => { for (let i = 0; i < n; i++) { const k = Math.floor(r() * 16); p(i, (r() - 0.5) * 24, -2.55, -1 - k * 1.3, 0.4, 1, 0, 0); } },
  ecosystem: (n, r, p) => {
    for (let i = 0; i < n; i++) {
      const k = i % 7; const c = ECO_NODES[k]; const R0 = k === 0 ? 1.3 : 0.75; const a = r() * TAU; const tilt = k * 0.7;
      p(i, c[0] + Math.cos(a) * R0, c[1] + Math.sin(a) * R0 * Math.cos(tilt), c[2] + Math.sin(a) * R0 * Math.sin(tilt), 0.16, -Math.sin(a), Math.cos(a) * Math.cos(tilt), Math.cos(a) * Math.sin(tilt));
    }
  },
  inside: (n, r, p) => { // rigging grid + LED wall frame
    const W = 10, D = 7.5;
    for (let i = 0; i < n; i++) {
      if (r() < 0.65) { const line = r() < 0.5, k = Math.floor(r() * 9), u = r(); p(i, line ? -W / 2 + u * W : -W / 2 + k * (W / 8), 3.2, line ? -D + k * (D / 8) : -D + u * D, 0.35, line ? 1 : 0, 0, line ? 0 : 1); }
      else { const side = Math.floor(r() * 4), u = r(); const pts = [[-4.5 + u * 9, 2.6, 1, 0], [-4.5 + u * 9, -2.2, 1, 0], [-4.5, -2.2 + u * 4.8, 0, 1], [4.5, -2.2 + u * 4.8, 0, 1]][side]; p(i, pts[0], pts[1], -D + 0.1, 0.3, pts[2], pts[3], 0); }
    }
  },
  globe: (n, r, p) => { // latitude rings + meridians
    for (let i = 0; i < n; i++) {
      const rr = GLOBE_R * 1.06;
      if (r() < 0.55) { const lat = (Math.floor(r() * 9) - 4) * (Math.PI / 10), lng = r() * TAU; p(i, Math.cos(lat) * Math.sin(lng) * rr, Math.sin(lat) * rr, Math.cos(lat) * Math.cos(lng) * rr, 0.14, Math.cos(lng), 0, -Math.sin(lng)); }
      else { const lng = Math.floor(r() * 12) * (TAU / 12), lat = (r() - 0.5) * Math.PI * 0.95; p(i, Math.cos(lat) * Math.sin(lng) * rr, Math.sin(lat) * rr, Math.cos(lat) * Math.cos(lng) * rr, 0.14, -Math.sin(lat) * Math.sin(lng), Math.cos(lat), -Math.sin(lat) * Math.cos(lng)); }
    }
  },
  people: (n, r, p) => { for (let i = 0; i < n; i++) { const k = i % 275, row = Math.floor(k / 25), col = k % 25; p(i, -6 + col * 0.5 + (row % 2) * 0.25, -2.2 + row * 0.42 + 0.05, -row * 0.55, 0.16, 0, 1, 0); } },
  impact: (n, r, p) => { // the final crown: a radiant fan rising from the horizon around the core
    for (let i = 0; i < n; i++) {
      if (r() < 0.7) { const a = Math.PI * (0.04 + (i / n) * 0.92); const u = 1.6 + r() * 6.5; p(i, Math.cos(a) * u, -0.6 + Math.sin(a) * u * 0.85, -3 - r() * 0.6, 0.3 + r() * 0.4, Math.cos(a), Math.sin(a) * 0.85, 0); }
      else { const a = r() * TAU, R0 = 1.4 + r() * 0.1; p(i, Math.cos(a) * R0, Math.sin(a) * R0 - 0.2, -2.5, 0.2, -Math.sin(a), Math.cos(a), 0); }
    }
  },
  ambient: (n, r, p) => { for (let i = 0; i < n; i++) { const th = r() * TAU; p(i, (r() - 0.5) * 24, (r() - 0.5) * 14, -5 - r() * 10, 0.12, Math.cos(th), Math.sin(th), r() - 0.5); } },
};
export function makeBlades(k: SceneKey, n: number): Blades {
  const pos = new Float32Array(n * 4), dir = new Float32Array(n * 3); const r = rng(777 + k.length * 31 + k.charCodeAt(0));
  B[k](n, r, (i, x, y, z, len, dx, dy, dz) => { pos.set([x, y, z, len], i * 4); const l = Math.hypot(dx, dy, dz) || 1; dir.set([dx / l, dy / l, dz / l], i * 3); });
  return { pos, dir };
}

/* ================================================================== CORE SCALE + CAMERA */
export const CORE_SCALE: Record<SceneKey, number> = { genesis: 0.18, hero: 1, connection: 1.15, events: 0.45, campaigns: 0.7, production: 0.95, reality: 0, gallery: 0, ecosystem: 1, inside: 0.25, globe: 0, people: 0.35, impact: 1.5, ambient: 0.3 };

type Cam = { from: [number, number, number]; to: [number, number, number]; look: [number, number, number]; fov: number; lookTo?: [number, number, number] };
// Each chapter's camera travels from → to across its scroll progress (scene-to-scene changes are damped).
export const CAMERA: Record<SceneKey, Cam> = {
  genesis: { from: [0, 0, 3.2], to: [0, 0, 3.2], look: [0, 0, 0], fov: 55 },
  hero: { from: [0, 0.3, 9.5], to: [0, 1.2, 7.8], look: [0, 0, 0], fov: 50 },
  connection: { from: [-4, 1.5, 10], to: [4, -0.5, 9], look: [0, 0, 0], fov: 50 },
  events: { from: [0, 0.4, 10.5], to: [1.2, 0.9, 6.5], look: [0, 0, -3], fov: 48 },
  campaigns: { from: [-1, 0, 2.5], to: [1, 0.2, 1.2], look: [0, 0, -3], fov: 62 },
  production: { from: [0, 0, 9], to: [0, 0, 3.2], look: [0, 0, -2], fov: 46 },
  reality: { from: [0, 0, 9], to: [0, 0, 2 - 5.5 * 13], look: [0, 0, -6], lookTo: [0, 0, -5.5 * 15], fov: 58 },
  gallery: { from: [0, 1.2, 8], to: [0, 0.8, 6], look: [0, -1, -6], fov: 50 },
  ecosystem: { from: [0, -1, 12], to: [0, 0.5, 10], look: [0, 0, 0], fov: 50 },
  inside: { from: [7, 2.6, 7], to: [4, 1.6, 4.5], look: [0, -0.8, -3], fov: 52 },
  globe: { from: [0, 0, 10.5], to: [0, 0, 9], look: [0, 0, 0], fov: 50 },
  people: { from: [0, 0.5, 10], to: [0, 1.6, 7.5], look: [0, -0.4, -2], fov: 50 },
  impact: { from: [0, 0.6, 12], to: [0, 1.8, 9], look: [0, 0.6, -2], fov: 52 },
  ambient: { from: [0, 0, 12], to: [0, 0, 12], look: [0, 0, 0], fov: 50 },
};

/* ================================================================== THEME PALETTES */
const hex = (h: string) => [parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255] as [number, number, number];
export const C = { cyan: hex("#009ADE"), cyanHi: hex("#33B4EC"), navy: hex("#001C38"), teal: hex("#1DB5AF"), amber: hex("#F6AA08"), orange: hex("#F75226"), white: hex("#FFFFFF"), mist: hex("#E4E4E4"), grey: hex("#C4C4C4"), char: hex("#333333"), steel: hex("#8A96A3") };
type Pal = [[number, number, number], [number, number, number]];
const SIG: Record<SceneKey, Pal> = { genesis: [C.cyan, C.white], hero: [C.cyan, C.white], connection: [C.cyan, C.teal], events: [C.amber, C.white], campaigns: [C.cyan, C.teal], production: [C.teal, C.white], reality: [C.cyanHi, C.white], gallery: [C.cyan, C.white], ecosystem: [C.cyan, C.white], inside: [C.teal, C.cyan], globe: [C.cyan, C.white], people: [C.white, C.amber], impact: [C.orange, C.amber], ambient: [C.cyan, C.navy] };
export const PALETTES: Record<"signature" | "light" | "editorial", (k: SceneKey) => Pal> = {
  signature: (k) => SIG[k],
  // Light Studio: ink-on-paper — navy structure with brand-colour accents
  light: (k) => [k === "events" ? hex("#B37A00") : k === "impact" ? hex("#C93A15") : k === "production" || k === "inside" ? hex("#11857F") : C.cyan, C.navy],
  // Dark Editorial: brushed metal with restrained cyan
  editorial: (k) => [k === "impact" ? C.orange : k === "events" ? C.amber : C.steel, k === "hero" || k === "ecosystem" ? C.cyan : C.mist],
};
