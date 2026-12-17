"use client";
/**
 * PureMinds V4 — "The Stage": the signature sculpture.
 * Three interlocking portal frames (one per business world: events, communications, production) in brushed aluminium,
 * smoked glass and anodised navy, standing on a polished plinth around a cinematic screen that plays real project
 * photography. Physically based materials lit by an image-based room environment plus a warm stage key light.
 * The canvas is only rendered in the chapters that use the sculpture (hero, connection, impact); elsewhere it stops.
 */
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { store, type SceneKey } from "@/lib/store";

export type Quality = { dpr: [number, number]; glass: boolean; beam: boolean; segments: number };

const ACTIVE: SceneKey[] = ["genesis", "hero", "connection", "impact"];
export const sculptureActive = (k: SceneKey) => ACTIVE.includes(k);
const damp = (a: number, b: number, l: number, dt: number) => THREE.MathUtils.damp(a, b, l, dt);
const easeIO = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** Portal outline as one contour: legs on the ground, semicircular head, open doorway. */
function portalGeometry(w: number, h: number, t: number, depth: number, segs: number) {
  const iw = w - t * 2, ih = h - t;
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - w / 2);
  s.absarc(0, h - w / 2, w / 2, Math.PI, 0, true);
  s.lineTo(w / 2, 0); s.lineTo(iw / 2, 0); s.lineTo(iw / 2, ih - iw / 2);
  s.absarc(0, ih - iw / 2, iw / 2, 0, Math.PI, false);
  s.lineTo(-iw / 2, 0); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 2, curveSegments: segs });
  g.translate(0, 0, -depth / 2); g.computeVertexNormals();
  return g;
}

function shadowTexture() {
  const c = document.createElement("canvas"); c.width = c.height = 256; const x = c.getContext("2d")!;
  const g = x.createRadialGradient(128, 128, 0, 128, 128, 128);
  g.addColorStop(0, "rgba(0,0,0,0.75)"); g.addColorStop(0.45, "rgba(0,0,0,0.35)"); g.addColorStop(1, "rgba(0,0,0,0)");
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** Set by PerfGuard when the device cannot sustain ~20 fps: the sculpture then renders only on scroll, never idle. */
let LOW_POWER = false; const LOW_EVENT = "pm:lowpower";
export const isLowPower = () => LOW_POWER;

const THEME = () => (document.documentElement.dataset.theme === "editorial" ? "editorial" : "signature");

/* ----------------------------------------------------------------- environment + light */
function Environment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pm = new THREE.PMREMGenerator(gl); const env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env; scene.environmentIntensity = 0.55;
    return () => { scene.environment = null; env.dispose(); pm.dispose(); };
  }, [gl, scene]);
  return (
    <>
      {/* warm stage key light — the sculpture is lit like a physical installation, not a hologram */}
      <directionalLight position={[-3.5, 5.5, 4]} intensity={2.2} color="#ffd9a0" />
      <directionalLight position={[4, 2.5, -3]} intensity={1.1} color="#6fc3ee" />
      <ambientLight intensity={0.12} />
    </>
  );
}

/* ----------------------------------------------------------------- cinematic screen */
const screenVert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const screenFrag = /* glsl */ `
uniform sampler2D uA; uniform sampler2D uB; uniform float uMix; uniform float uZoom; uniform float uAspA; uniform float uAspB; uniform float uLit;
varying vec2 vUv;
vec2 cover(vec2 uv, float asp){ float s = 1.777 / asp; vec2 c = uv - .5; if (s > 1.) c.y *= 1. / s; else c.x *= s; return c / uZoom + .5; }
void main(){
  vec3 a = texture2D(uA, cover(vUv, uAspA)).rgb; vec3 b = texture2D(uB, cover(vUv, uAspB)).rgb;
  vec3 col = mix(a, b, smoothstep(0., 1., uMix));
  float v = smoothstep(.95, .45, length((vUv - .5) * vec2(1.1, 1.4)));
  gl_FragColor = vec4(col * mix(.55, 1., v) * uLit, 1.0);
  #include <colorspace_fragment>
}`;
function Screen({ reduced }: { reduced: boolean }) {
  const mat = useMemo(() => new THREE.ShaderMaterial({ vertexShader: screenVert, fragmentShader: screenFrag, toneMapped: false,
    uniforms: { uA: { value: null }, uB: { value: null }, uMix: { value: 0 }, uZoom: { value: 1 }, uAspA: { value: 1.6 }, uAspB: { value: 1.6 }, uLit: { value: 0 } } }), []);
  const st = useRef({ list: [] as THREE.Texture[], i: 0, t: 0, srcs: "" });
  useEffect(() => {
    const loader = new THREE.TextureLoader(); let alive = true;
    const load = () => {
      const items = store.get().corridor; const key = items.map((x) => x.src).join("|"); if (!items.length || key === st.current.srcs) return;
      st.current.srcs = key; st.current.list.forEach((t) => t.dispose()); st.current.list = [];
      items.slice(0, 8).forEach((it, k) => loader.load(it.src, (tx) => {
        if (!alive) return tx.dispose(); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; st.current.list[k] = tx;
        if (k === 0) { mat.uniforms.uA.value = tx; mat.uniforms.uB.value = tx; const im = tx.image as HTMLImageElement; mat.uniforms.uAspA.value = mat.uniforms.uAspB.value = im.width / im.height; }
      }));
    };
    load(); const un = store.subscribe(load);
    return () => { alive = false; un(); st.current.list.forEach((t) => t.dispose()); mat.dispose(); };
  }, [mat]);
  useFrame((_, dt) => {
    const s = st.current; const u = mat.uniforms; const d = Math.min(dt, 0.05);
    u.uLit.value = damp(u.uLit.value, u.uA.value ? 1 : 0, 2, d);
    const ready = s.list.filter(Boolean); if (ready.length < 2 || reduced) return;
    s.t += d; u.uZoom.value = 1 + (s.t % 6) * 0.012;
    if (s.t > 6) { // every 6 s: crossfade to the next real project
      s.t = 0; s.i = (s.i + 1) % ready.length; u.uA.value = u.uB.value; u.uAspA.value = u.uAspB.value;
      u.uB.value = ready[s.i]; const im = ready[s.i].image as HTMLImageElement; u.uAspB.value = im.width / im.height; u.uMix.value = 0;
    }
    if (u.uMix.value < 1) u.uMix.value = Math.min(1, u.uMix.value + d * 0.8); else { u.uA.value = u.uB.value; u.uAspA.value = u.uAspB.value; }
  });
  return (
    <group position={[0, 0.98, 0]}>
      <mesh material={mat}><planeGeometry args={[1.44, 0.81]} /></mesh>
      {/* bezel: thin dark frame so the screen reads as a physical object */}
      <mesh position={[0, 0, -0.012]}><boxGeometry args={[1.49, 0.86, 0.02]} /><meshStandardMaterial color="#05101c" metalness={0.6} roughness={0.35} /></mesh>
    </group>
  );
}

/* ----------------------------------------------------------------- light beam (signature only) */
function Beam() {
  const mat = useMemo(() => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.NormalBlending, side: THREE.DoubleSide, premultipliedAlpha: false,
    uniforms: { uO: { value: 0 } },
    vertexShader: `varying float vY; varying vec3 vN; varying vec3 vV; void main(){ vY = uv.y; vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
    fragmentShader: `uniform float uO; varying float vY; varying vec3 vN; varying vec3 vV; void main(){ float e = pow(abs(dot(vN, vV)), 1.6); float a = e * vY * uO; gl_FragColor = vec4(vec3(1.,.86,.62), a); }` }), []);
  useEffect(() => () => mat.dispose(), [mat]);
  useFrame((_, dt) => { mat.uniforms.uO.value = damp(mat.uniforms.uO.value, THEME() === "signature" ? 0.09 : 0, 2, Math.min(dt, 0.05)); });
  return <mesh material={mat} position={[0, 3.1, 0]}><coneGeometry args={[1.35, 3.4, 40, 1, true]} /></mesh>;
}

/* ----------------------------------------------------------------- the sculpture */
const WORLDS = [
  { key: "events", w: 2.3, h: 2.25, t: 0.17, angle: 0 },
  { key: "campaigns", w: 2.05, h: 2.02, t: 0.15, angle: Math.PI / 3 },
  { key: "production", w: 1.8, h: 1.8, t: 0.14, angle: (Math.PI * 2) / 3 },
] as const;

function Sculpture({ q, reduced }: { q: Quality; reduced: boolean }) {
  const root = useRef<THREE.Group>(null!);
  const arches = useRef<THREE.Group[]>([]);
  const assembled = useRef(reduced ? 1 : 0); const t0 = useRef(0);
  const { size } = useThree();
  const geos = useMemo(() => WORLDS.map((w) => portalGeometry(w.w, w.h, w.t, 0.16, q.segments)), [q.segments]);
  const inlay = useMemo(() => portalGeometry(1.8 - 0.14 * 2 + 0.03, 1.8 - 0.14 + 0.015, 0.015, 0.012, q.segments), [q.segments]);
  const mats = useMemo(() => {
    // Desktop Full: physical materials (clearcoat, transmission). Phones/Balanced: standard PBR (cheaper shaders, same look at that size).
    const P = q.glass;
    const aluminium = P ? new THREE.MeshPhysicalMaterial({ color: "#c9cdd2", metalness: 1, roughness: 0.32, clearcoat: 0.4, clearcoatRoughness: 0.25 }) : new THREE.MeshStandardMaterial({ color: "#c9cdd2", metalness: 1, roughness: 0.3 });
    const glass = q.glass
      ? new THREE.MeshPhysicalMaterial({ color: "#a9c6d8", metalness: 0, roughness: 0.12, transmission: 0.92, thickness: 0.35, ior: 1.45, attenuationColor: new THREE.Color("#5f8aa6"), attenuationDistance: 1.4 })
      : new THREE.MeshStandardMaterial({ color: "#7fa3bb", metalness: 0.3, roughness: 0.12, transparent: true, opacity: 0.42 });
    const anodised = P ? new THREE.MeshPhysicalMaterial({ color: "#0b2a4a", metalness: 0.85, roughness: 0.38, clearcoat: 0.6 }) : new THREE.MeshStandardMaterial({ color: "#0b2a4a", metalness: 0.85, roughness: 0.34 });
    const accent = new THREE.MeshBasicMaterial({ color: "#009ADE", toneMapped: false });
    const plinth = new THREE.MeshStandardMaterial({ color: "#04070b", metalness: 0, roughness: 0.6, envMapIntensity: 0.2 });
    const shadow = new THREE.MeshBasicMaterial({ map: shadowTexture(), transparent: true, depthWrite: false });
    return { list: [aluminium, glass, anodised], accent, plinth, shadow };
  }, [q.glass]);
  useEffect(() => () => { geos.forEach((g) => g.dispose()); inlay.dispose(); [...mats.list, mats.accent, mats.plinth].forEach((m) => m.dispose()); mats.shadow.map?.dispose(); mats.shadow.dispose(); }, [geos, inlay, mats]);

  const v = useMemo(() => new THREE.Vector3(), []);
  const spin = useRef(0);
  useFrame(({ camera }, dt) => {
    const s = store.get(); const d = Math.min(dt, 0.25); const k = s.scene;
    // assembly: the portals rise from the plinth once the intro has finished (the brand reveal)
    // wall-clock based so the reveal completes on time even at low frame rates
    if (!s.introActive) { const now = performance.now(); if (!t0.current) t0.current = now; assembled.current = reduced || LOW_POWER ? 1 : Math.min(1, (now - t0.current) / 2400); }
    const a = easeIO(assembled.current);
    const heroP = k === "hero" ? s.sceneProgress : k === "genesis" ? 0 : 1;
    const open = k === "connection" ? 0.55 + s.sceneProgress * 0.35 : k === "hero" ? heroP * 0.55 : 0; // portals open like an aperture
    spin.current += reduced ? 0 : d * (k === "connection" ? 0.09 : 0.045);
    const px = s.pointer.x < 2 && !reduced ? s.pointer.x : 0, py = s.pointer.y < 2 && !reduced ? s.pointer.y : 0;
    root.current.rotation.y = damp(root.current.rotation.y, spin.current * 0.4 + px * 0.35 - 0.35, 3, d);
    root.current.rotation.x = damp(root.current.rotation.x, -py * 0.05, 3, d);
    arches.current.forEach((g, i) => {
      if (!g) return; const w = WORLDS[i];
      g.rotation.y = damp(g.rotation.y, w.angle + spin.current * (i - 1) * 0.6 + open * (i - 1) * 0.9, 2.5, d);
      g.position.y = (1 - a) * -2.4 * (1 + i * 0.25);
      g.scale.setScalar(0.92 + a * 0.08);
    });
    // side placement in the connection chapter (mirrored for RTL)
    const wide = size.width / size.height > 1.15; const rtl = document.documentElement.dir === "rtl";
    const side = rtl ? -1 : 1; const ox = !wide ? 0 : k === "connection" ? side * 1.55 : (k === "hero" || k === "genesis") ? side * 1.6 * (1 - (k === "hero" ? s.sceneProgress : 0) * 0.6) : k === "impact" ? side * 1.9 : 0;
    root.current.position.x = damp(root.current.position.x, ox, 2.2, d);
    // project the top of each portal to the screen for the accessible DOM hotspots
    const on = (k === "hero") && a > 0.98;
    WORLDS.forEach((w, i) => {
      const el = document.querySelector<HTMLElement>(`[data-hotspot="${w.key}"]`); const g = arches.current[i]; if (!el || !g) return;
      v.set((w.w / 2 - w.t / 2) * (i === 1 ? -1 : 1), w.h * (0.62 - i * 0.12), 0.09).applyMatrix4(g.matrixWorld).project(camera);
      const vis = on && v.z < 1;
      el.style.transform = `translate3d(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px, 0)`;
      el.dataset.visible = vis ? "1" : "0";
    });
  });

  return (
    <group ref={root}>
      {WORLDS.map((w, i) => (
        <group key={w.key} ref={(el) => { if (el) arches.current[i] = el; }} rotation={[0, w.angle, 0]} position={[0, -3, 0]}>
          <mesh geometry={geos[i]} material={mats.list[i]} />
          {i === 2 && <mesh geometry={inlay} material={mats.accent} position={[0, 0, 0.081]} />}
        </group>
      ))}
      <Screen reduced={reduced} />
      <mesh material={mats.plinth} position={[0, -0.05, 0]}><cylinderGeometry args={[1.42, 1.48, 0.1, q.segments * 2]} /></mesh>
      <mesh material={mats.shadow} rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.099, 0]}><planeGeometry args={[5, 5]} /></mesh>
      {q.beam && <Beam />}
    </group>
  );
}

/* ----------------------------------------------------------------- camera */
type Shot = { pos: [number, number, number]; look: [number, number, number]; fov: number };
const SHOTS: Partial<Record<SceneKey, [Shot, Shot]>> = {
  genesis: [{ pos: [0, 1.3, 7.4], look: [0, 1.05, 0], fov: 32 }, { pos: [0, 1.3, 7.4], look: [0, 1.05, 0], fov: 32 }],
  hero: [{ pos: [0.3, 1.45, 7.2], look: [0, 1.05, 0], fov: 32 }, { pos: [0, 1.2, 4.8], look: [0, 1.02, 0], fov: 35 }],
  connection: [{ pos: [0.6, 1.9, 7.6], look: [0, 1.0, 0], fov: 32 }, { pos: [-0.8, 1.4, 7.0], look: [0, 1.05, 0], fov: 32 }],
  impact: [{ pos: [0, 2.2, 7.8], look: [0, 1.1, 0], fov: 30 }, { pos: [0, 1.2, 5.6], look: [0, 1.05, 0], fov: 33 }],
};
function CameraRig({ reduced }: { reduced: boolean }) {
  const { camera, size } = useThree();
  const p = useMemo(() => new THREE.Vector3(), []); const l = useMemo(() => new THREE.Vector3(), []); const look = useRef(new THREE.Vector3(0, 1, 0));
  const a = useMemo(() => new THREE.Vector3(), []); const b = useMemo(() => new THREE.Vector3(), []);
  useFrame((_, dt) => {
    const s = store.get(); const shots = SHOTS[s.scene] ?? SHOTS.connection!; const d = Math.min(dt, 0.25); const cam = camera as THREE.PerspectiveCamera;
    const t = easeIO(s.scene === "genesis" ? 0 : s.sceneProgress);
    p.lerpVectors(a.set(...shots[0].pos), b.set(...shots[1].pos), t); l.lerpVectors(a.set(...shots[0].look), b.set(...shots[1].look), t);
    // portrait framing: pull back and keep the sculpture in the upper half, above the copy
    const aspect = size.width / Math.max(1, size.height);
    if (aspect < 1) { const k = 1 - aspect; p.sub(l).multiplyScalar(1 + k * 1.05).add(l); l.y -= k * 0.95; p.y -= k * 0.35; }
    if (!reduced && s.pointer.x < 2) { p.x += s.pointer.x * 0.35; p.y += s.pointer.y * 0.18; }
    if (reduced) cam.position.copy(p); else { cam.position.x = damp(cam.position.x, p.x, 2.2, d); cam.position.y = damp(cam.position.y, p.y, 2.2, d); cam.position.z = damp(cam.position.z, p.z, 2.2, d); }
    look.current.lerp(l, reduced ? 1 : Math.min(1, d * 2.5)); cam.lookAt(look.current);
    const fov = shots[0].fov + (shots[1].fov - shots[0].fov) * t; if (Math.abs(fov - cam.fov) > 0.01) { cam.fov = reduced ? fov : damp(cam.fov, fov, 2, d); cam.updateProjectionMatrix(); }
  });
  return null;
}

/* ----------------------------------------------------------------- lifecycle */
function Ready() { const sent = useRef(false); useFrame(() => { (window as any).__pmFrames = ((window as any).__pmFrames || 0) + 1; if (!sent.current) { sent.current = true; requestAnimationFrame(() => store.set({ sceneReady: true })); } }); return null; }
/** Renders only while a sculpture chapter is on screen and the tab is visible; otherwise the GPU is idle. */
function Loop({ reduced }: { reduced: boolean }) {
  const { setFrameloop, invalidate } = useThree() as any;
  useEffect(() => {
    let last = ""; let lastInv = 0; let pending = 0;
    const apply = () => {
      const s = store.get(); const on = !document.hidden && sculptureActive(s.scene);
      const mode = !on ? "never" : reduced || LOW_POWER ? "demand" : "always";
      if (mode !== last) { last = mode; setFrameloop(mode); }
      if (on && (reduced || LOW_POWER)) {
        // low power: at most ~8 redraws per second, only when the visitor scrolls
        const now = performance.now(); const gap = 125 - (now - lastInv);
        if (gap <= 0) { lastInv = now; invalidate(); } else if (!pending) pending = window.setTimeout(() => { pending = 0; lastInv = performance.now(); invalidate(); }, gap);
      }
    };
    apply(); const un = store.subscribe(apply); document.addEventListener("visibilitychange", apply); addEventListener(LOW_EVENT, apply);
    return () => { un(); document.removeEventListener("visibilitychange", apply); removeEventListener(LOW_EVENT, apply); clearTimeout(pending); };
  }, [setFrameloop, invalidate, reduced]);
  return null;
}
/** Frame-budget guard: if frames average > 50 ms once the sculpture has assembled, switch to low-power rendering. */
function PerfGuard() {
  const { gl } = useThree(); const acc = useRef({ t: 0, f: 0, start: 0 });
  useFrame((_, dt) => {
    if (LOW_POWER) return; const a = acc.current; const now = performance.now();
    if (!a.start) a.start = now; if (now - a.start < 1500) return; // skip shader warm-up
    a.t += dt; a.f++;
    if (a.f >= 6 || now - a.start > 3000) { // decide quickly: a slow device should not pay for many slow frames
      if (a.t / a.f > 0.05) { LOW_POWER = true; gl.setPixelRatio(1); document.documentElement.dataset.lowpower = "1"; dispatchEvent(new Event(LOW_EVENT)); }
      a.t = 0; a.f = 0; a.start = now; // keep watching (e.g. a thermally throttled phone)
    }
  });
  return null;
}
function AdaptiveQuality() {
  const { gl } = useThree(); const acc = useRef({ t: 0, f: 0, n: 0 });
  useFrame((_, dt) => { const a = acc.current; if (a.n > 2) return; a.t += dt; a.f++; if (a.f === 120) { if (a.t / a.f > 1 / 40 && gl.getPixelRatio() > 1) gl.setPixelRatio(Math.max(1, gl.getPixelRatio() - 0.3)); a.t = 0; a.f = 0; a.n++; } });
  return null;
}

export default function Scene({ q, reduced }: { q: Quality; reduced: boolean }) {
  return (
    <Canvas dpr={q.dpr} frameloop={reduced ? "demand" : "always"} aria-hidden
      gl={{ antialias: q.glass, alpha: true, powerPreference: "high-performance", stencil: false, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      camera={{ fov: 32, near: 0.1, far: 60, position: [0, 1.3, 7.4] }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}>
      <Environment />
      <Sculpture q={q} reduced={reduced} />
      <CameraRig reduced={reduced} />
      <Ready />
      <Loop reduced={reduced} />
      {!reduced && <><AdaptiveQuality /><PerfGuard /></>}
    </Canvas>
  );
}
